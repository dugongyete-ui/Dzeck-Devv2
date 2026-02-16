import { MAX_TOKENS } from './constants';
import { getSystemPrompt } from './prompts';
import { classifyIntent, type ClassifiedIntent } from './intent-classifier';
import { getModeConfig } from './mode-controller';
import { checkOutputSecurity } from './security-guard';

interface ToolResult<Name extends string, Args, Result> {
  toolCallId: string;
  toolName: Name;
  args: Args;
  result: Result;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  toolInvocations?: ToolResult<string, unknown, unknown>[];
}

export type Messages = Message[];

export type StreamingOptions = {
  toolChoice?: string;
  conversationId?: string;
  onFinish?: (params: { text: string; finishReason: string; conversationId?: string }) => void | Promise<void>;
};

const KIMI_API_URL = 'https://api-kimi--ngizvd1.replit.app/v1/messages';
const KIMI_MODEL = 'kimi-k2-0905-preview';

function detectExistingProject(messages: Messages): boolean {
  for (const msg of messages) {
    if (msg.role === 'assistant' && msg.content.includes('<boltArtifact')) {
      return true;
    }
  }
  return false;
}

function getLastUserMessage(messages: Messages): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      return messages[i].content;
    }
  }
  return '';
}

function extractClientContext(message: string): { cleanMessage: string; errorContext: string; memoryContext: string } {
  let cleanMessage = message;
  let errorContext = '';
  let memoryContext = '';

  const errorMatch = message.match(/<runtime_errors>([\s\S]*?)<\/runtime_errors>/);
  if (errorMatch) {
    errorContext = errorMatch[0];
    cleanMessage = cleanMessage.replace(errorMatch[0], '').trim();
  }

  const memoryMatch = message.match(/<project_memory>([\s\S]*?)<\/project_memory>/);
  if (memoryMatch) {
    memoryContext = memoryMatch[0];
    cleanMessage = cleanMessage.replace(memoryMatch[0], '').trim();
  }

  return { cleanMessage, errorContext, memoryContext };
}

const ARTIFACT_REMINDER = `

CRITICAL REMINDER: You MUST respond using <boltArtifact> and <boltAction> tags for ANY code-related request. 
- For file creation/modification: use <boltAction type="file" filePath="path/to/file">content</boltAction>
- For shell commands: use <boltAction type="shell">command</boltAction>
- Wrap all actions in <boltArtifact id="unique-id" title="Description">...</boltArtifact>
- NEVER show code in markdown code blocks when the user wants you to create or modify files.
- NEVER suggest the user manually create files or run commands. YOU do it via artifacts.
- If fixing code, output the COMPLETE fixed file content inside a <boltAction type="file"> tag.
- ALWAYS respond in the same language the user uses (if Indonesian, respond in Indonesian).
`;

function buildMessagesPayload(messages: Messages): {
  system: string;
  messages: Array<{ role: string; content: string }>;
  intent: ClassifiedIntent;
} {
  const lastUserMessage = getLastUserMessage(messages);
  const hasExistingProject = detectExistingProject(messages);

  const { cleanMessage, errorContext, memoryContext } = extractClientContext(lastUserMessage);

  const intent = classifyIntent(cleanMessage, hasExistingProject);
  let systemPrompt = getSystemPrompt(undefined, intent);

  if (memoryContext) {
    systemPrompt += `\n\n${memoryContext}`;
  }

  if (errorContext) {
    systemPrompt += `\n\n${errorContext}`;
  }

  systemPrompt += ARTIFACT_REMINDER;

  const apiMessages: Array<{ role: string; content: string }> = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    let content = msg.content;

    if (i === messages.length - 1 && msg.role === 'user') {
      const { cleanMessage: cleaned } = extractClientContext(content);
      content = cleaned;

      if (intent.type !== 'explain') {
        content += '\n\n[Remember: Always use <boltArtifact> tags for code. Never show code in plain text or markdown code blocks.]';
      }
    }

    apiMessages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content,
    });
  }

  if (apiMessages.length === 0) {
    apiMessages.push({ role: 'user', content: 'Hello' });
  }

  if (apiMessages[0].role === 'assistant') {
    apiMessages.unshift({ role: 'user', content: 'Hello' });
  }

  const cleaned: Array<{ role: string; content: string }> = [];
  for (const msg of apiMessages) {
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === msg.role) {
      cleaned[cleaned.length - 1].content += '\n' + msg.content;
    } else {
      cleaned.push({ ...msg });
    }
  }

  return { system: systemPrompt, messages: cleaned, intent };
}

export async function streamText(messages: Messages, _env?: any, options?: StreamingOptions) {
  const { system, messages: apiMessages, intent } = buildMessagesPayload(messages);
  const modeConfig = getModeConfig(intent);

  console.log(`[dzeck.dev] Mode: ${modeConfig.name} | Intent: ${intent.type} | Confidence: ${intent.confidence.toFixed(2)} | Tech: ${intent.context.mentionedTech.join(', ') || 'none'} | Files: ${intent.context.mentionedFiles.join(', ') || 'none'} | ConvID: ${options?.conversationId || 'new'}`);

  const requestBody: Record<string, any> = {
    model: KIMI_MODEL,
    max_tokens: modeConfig.maxTokens || MAX_TOKENS,
    system,
    messages: apiMessages,
    stream: true,
  };

  if (options?.conversationId) {
    requestBody.conversation_id = options.conversationId;
  }


  let response: Response;
  const MAX_RETRIES = 2;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);

      response = await fetch(KIMI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (response!.ok) {
        lastError = null;
        break;
      }

      const errorText = await response!.text().catch(() => 'Unknown error');
      lastError = new Error(`Kimi API request failed with status ${response!.status}: ${errorText}`);

      if (response!.status >= 400 && response!.status < 500) {
        break;
      }
    } catch (fetchError) {
      const isAborted = fetchError instanceof Error && fetchError.name === 'AbortError';
      if (isAborted) {
        lastError = new Error('API request timeout after 60 seconds');
      } else {
        lastError = new Error(`Failed to connect to Kimi API: ${fetchError}`);
      }
    }

    if (attempt < MAX_RETRIES) {
      console.log(`[dzeck.dev] API retry attempt ${attempt + 1}/${MAX_RETRIES}`);
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }

  if (lastError) {
    throw lastError;
  }

  const encoder = new TextEncoder();
  let fullText = '';

  const readableStream = new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      if (!reader) {
        controller.close();
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let stopReason = 'stop';
      let capturedConversationId = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr || jsonStr === '[DONE]') continue;

              try {
                const event = JSON.parse(jsonStr);

                if (event.type === 'message_start' && event.message?.id) {
                  capturedConversationId = event.message.id;
                  console.log(`[dzeck.dev] Captured conversation ID: ${capturedConversationId}`);
                } else if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
                  const text = event.delta.text;
                  fullText += text;
                  const formatted = `0:${JSON.stringify(text)}\n`;
                  controller.enqueue(encoder.encode(formatted));
                } else if (event.type === 'message_delta' && event.delta?.stop_reason) {
                  stopReason = event.delta.stop_reason === 'max_tokens' ? 'length' : 'stop';
                }
              } catch (_parseErr) {
              }
            }
          }
        }
      } catch (err) {
        console.error('Stream reading error:', err);
      } finally {
        const securityCheck = checkOutputSecurity(fullText);
        if (securityCheck.warnings.length > 0) {
          console.warn('[Security] Warnings in AI output:', securityCheck.warnings.join(', '));
        }

        if (capturedConversationId) {
          const cidEvent = `g:${JSON.stringify({ conversationId: capturedConversationId })}\n`;
          controller.enqueue(encoder.encode(cidEvent));
        }

        controller.close();

        if (options?.onFinish) {
          try {
            await options.onFinish({ text: fullText, finishReason: stopReason, conversationId: capturedConversationId });
          } catch (_e) {
          }
        }
      }
    },
  });

  return {
    toAIStream: () => readableStream,
    text: fullText,
  };
}

import { type ActionFunctionArgs } from '@remix-run/node';
import { MAX_RESPONSE_SEGMENTS, MAX_TOKENS } from '~/lib/.server/llm/constants';
import { CONTINUE_PROMPT } from '~/lib/.server/llm/prompts';
import { streamText, type Messages, type StreamingOptions } from '~/lib/.server/llm/stream-text';
import SwitchableStream from '~/lib/.server/llm/switchable-stream';

const kimiConversationMap = new Map<string, string>();

export async function action(args: ActionFunctionArgs) {
  return chatAction(args);
}

async function chatAction({ request }: ActionFunctionArgs) {
  const { messages, conversationId } = await request.json<{ messages: Messages; conversationId?: string }>();

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Messages array is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const stream = new SwitchableStream();
  const kimiConvId = conversationId ? kimiConversationMap.get(conversationId) : undefined;
  let activeConversationId = kimiConvId;

  if (conversationId) {
    console.log(`[dzeck.dev] Client chatId: ${conversationId} → Kimi convId: ${kimiConvId || 'new'}`);
  }

  try {
    const options: StreamingOptions = {
      toolChoice: 'none',
      conversationId: activeConversationId,
      onFinish: async ({ text: content, finishReason, conversationId: newConvId }) => {
        if (newConvId && conversationId) {
          kimiConversationMap.set(conversationId, newConvId);
          activeConversationId = newConvId;
          console.log(`[dzeck.dev] Stored mapping: chatId ${conversationId} → Kimi ${newConvId}`);
        }

        if (finishReason !== 'length') {
          return stream.close();
        }

        if (stream.switches >= MAX_RESPONSE_SEGMENTS) {
          console.log(`[dzeck.dev] Maximum response segments reached (${MAX_RESPONSE_SEGMENTS})`);
          return stream.close();
        }

        const switchesLeft = MAX_RESPONSE_SEGMENTS - stream.switches;

        console.log(`[dzeck.dev] Reached max token limit (${MAX_TOKENS}): Continuing message (${switchesLeft} switches left)`);

        messages.push({ role: 'assistant', content });
        messages.push({ role: 'user', content: CONTINUE_PROMPT });

        const continueOptions: StreamingOptions = {
          ...options,
          conversationId: activeConversationId,
        };

        try {
          const result = await streamText(messages, undefined, continueOptions);
          return stream.switchSource(result.toAIStream());
        } catch (continueError: any) {
          console.error('[dzeck.dev] Continuation error:', continueError?.message);
          return stream.close();
        }
      },
    };

    const result = await streamText(messages, undefined, options);

    stream.switchSource(result.toAIStream());

    return new Response(stream.readable, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (error: any) {
    console.error('[dzeck.dev] Chat API error:', error?.message || error);

    const errorMessage = error?.message || '';
    let statusCode = 500;
    let responseText = 'Terjadi kesalahan saat memproses permintaan Anda';

    if (errorMessage.includes('timeout')) {
      statusCode = 503;
      responseText = 'AI sedang sibuk, coba lagi dalam beberapa saat';
    } else if (errorMessage.includes('Failed to connect')) {
      statusCode = 503;
      responseText = 'Layanan AI tidak tersedia. Silakan coba lagi.';
    }

    return new Response(responseText, {
      status: statusCode,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

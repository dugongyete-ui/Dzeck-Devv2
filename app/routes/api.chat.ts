import { type ActionFunctionArgs } from '@remix-run/node';
import { MAX_RESPONSE_SEGMENTS, MAX_TOKENS } from '~/lib/.server/llm/constants';
import { CONTINUE_PROMPT } from '~/lib/.server/llm/prompts';
import { streamText, type Messages, type StreamingOptions } from '~/lib/.server/llm/stream-text';
import SwitchableStream from '~/lib/.server/llm/switchable-stream';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { conversationMappings } from '../../shared/models/auth';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool);

async function getKimiConversationId(clientChatId: string): Promise<string | undefined> {
  try {
    const [mapping] = await db
      .select()
      .from(conversationMappings)
      .where(eq(conversationMappings.clientChatId, clientChatId));
    return mapping?.kimiConversationId;
  } catch (e) {
    console.error('[dzeck.dev] DB read error:', e);
    return undefined;
  }
}

async function storeKimiConversationId(clientChatId: string, kimiConvId: string): Promise<void> {
  try {
    await db
      .insert(conversationMappings)
      .values({
        clientChatId,
        kimiConversationId: kimiConvId,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: conversationMappings.clientChatId,
        set: {
          kimiConversationId: kimiConvId,
          updatedAt: new Date(),
        },
      });
  } catch (e) {
    console.error('[dzeck.dev] DB write error:', e);
  }
}

export async function action(args: ActionFunctionArgs) {
  return chatAction(args);
}

async function chatAction({ request }: ActionFunctionArgs) {
  const { messages, conversationId } = (await request.json()) as { messages: Messages; conversationId?: string };

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Messages array is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const stream = new SwitchableStream();
  let kimiConvId: string | undefined;

  if (conversationId) {
    kimiConvId = await getKimiConversationId(conversationId);
    console.log(`[dzeck.dev] Client chatId: ${conversationId} → Kimi convId: ${kimiConvId || 'new'}`);
  }

  let activeConversationId = kimiConvId;

  try {
    const options: StreamingOptions = {
      toolChoice: 'none',
      conversationId: activeConversationId,
      onFinish: async ({ text: content, finishReason, conversationId: newConvId }) => {
        if (newConvId && conversationId) {
          await storeKimiConversationId(conversationId, newConvId);
          activeConversationId = newConvId;
          console.log(`[dzeck.dev] Stored mapping (DB): chatId ${conversationId} → Kimi ${newConvId}`);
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

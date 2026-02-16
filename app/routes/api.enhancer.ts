import { type ActionFunctionArgs } from '@remix-run/node';
import { stripIndents } from '~/utils/stripIndent';

const KIMI_API_URL = 'https://api-kimi--ngizvd1.replit.app/v1/messages';
const KIMI_MODEL = 'kimi-k2-0905-preview';

const ENHANCER_SYSTEM_PROMPT = stripIndents`
  You are an expert prompt engineer for an AI coding assistant called dzeck.dev.
  Your ONLY job is to take a user's rough prompt and transform it into a detailed, specific, and well-structured prompt that will produce the best possible code output.

  RULES:
  - Output ONLY the improved prompt text. Nothing else.
  - Do NOT write code. Do NOT explain. Do NOT add commentary.
  - Do NOT wrap the output in quotes, markdown, or tags.
  - Keep the same language as the original prompt (if Indonesian, respond in Indonesian).
  - Make the prompt more specific by adding:
    - Exact tech stack recommendations (e.g., "using React + Vite + TypeScript + Tailwind CSS")
    - UI/UX details (colors, layout, responsive behavior, animations)
    - Feature details (what should each page/component do)
    - Data structures (what fields/models are needed)
    - Edge cases to handle (loading states, error handling, empty states)
  - Keep the improved prompt concise but comprehensive (2-4 paragraphs max).
  - Preserve the user's original intent — enhance, don't change direction.

  EXAMPLES:
  Input: "buat todo app"
  Output: "Buatkan aplikasi Todo List modern menggunakan React + Vite + TypeScript + Tailwind CSS. Fitur: tambah task dengan input field dan tombol, tandai task selesai dengan checkbox (strikethrough), hapus task dengan tombol delete, filter task (Semua/Aktif/Selesai), counter task tersisa. UI: clean minimalist design, warna utama indigo/slate, card shadow, animasi smooth saat tambah/hapus task, responsive mobile-first. Simpan data di localStorage agar persist."

  Input: "make a landing page"
  Output: "Create a modern, responsive landing page using Vite + vanilla HTML/CSS/JS. Sections: Hero with gradient background, bold headline, subtitle, and CTA button with hover animation. Features section with 3-4 cards using icons. Testimonials carousel. Pricing table with 3 tiers (Free/Pro/Enterprise). Footer with links and social icons. Use smooth scroll navigation, intersection observer for fade-in animations, mobile hamburger menu. Color scheme: dark navy (#0f172a) with accent blue (#3b82f6). Google Fonts: Inter for body, Poppins for headings."
`;

export async function action(args: ActionFunctionArgs) {
  return enhancerAction(args);
}

async function enhancerAction({ request }: ActionFunctionArgs) {
  const { message } = (await request.json()) as { message: string };

  try {
    const requestBody = {
      model: KIMI_MODEL,
      max_tokens: 2048,
      system: ENHANCER_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Improve this prompt for an AI coding assistant:\n\n${message}`,
        },
      ],
      stream: true,
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(KIMI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      console.error('[Enhancer] API error:', response.status, errorText);
      throw new Error(`Enhancer API failed: ${response.status}`);
    }

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(streamController) {
        const reader = response.body?.getReader();
        if (!reader) {
          streamController.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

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

                  if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
                    const text = event.delta.text;
                    streamController.enqueue(encoder.encode(text));
                  }
                } catch (_parseErr) {
                }
              }
            }
          }
        } catch (err) {
          console.error('[Enhancer] Stream error:', err);
        } finally {
          streamController.close();
        }
      },
    });

    return new Response(readableStream, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (error: any) {
    console.log('Enhancer error:', error?.message || error);

    throw new Response(null, {
      status: 500,
      statusText: 'Internal Server Error',
    });
  }
}

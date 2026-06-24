import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  private async translateWithOpenRouter(
    language: string,
    payload: Record<string, string>,
  ): Promise<Record<string, string>> {
    const prompt = `
Translate every VALUE into ${language}.

STRICT RULES:
- Keep ALL keys unchanged.
- Translate ONLY values.
- Return ONLY valid JSON.
- No markdown.
- No explanations.
- No comments.
- Preserve placeholders exactly.

Input:
${JSON.stringify(payload)}
`;

    const controller = new AbortController();

    const timeout = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',

        signal: controller.signal,

        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,

          'Content-Type': 'application/json',

          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',

          'X-Title': 'JsonLingo',
        },

        body: JSON.stringify({
          model: 'deepseek/deepseek-chat-v3-0324:free',

          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],

          temperature: 0.1,
        }),
      },
    );

    clearTimeout(timeout);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || 'OpenRouter request failed');
    }

    const text = data?.choices?.[0]?.message?.content;

    if (!text) {
      throw new Error('OpenRouter returned empty response');
    }

    const cleaned = text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);

      if (!match) {
        throw new Error('Invalid JSON response from OpenRouter');
      }

      return JSON.parse(match[0]);
    }
  }

  private async translateWithGemini(
    language: string,
    payload: Record<string, string>,
  ): Promise<Record<string, string>> {
    const prompt = `
Translate every VALUE into ${language}.

STRICT RULES:
- Keep ALL keys unchanged.
- Translate ONLY values.
- Return ONLY valid JSON.
- No markdown.
- No explanations.
- No comments.
- Preserve placeholders exactly.

Input:
${JSON.stringify(payload)}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || 'Gemini request failed');
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('Gemini returned empty response');
    }

    const cleaned = text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);

      if (!match) {
        throw new Error('Invalid JSON response from Gemini');
      }

      return JSON.parse(match[0]);
    }
  }
  async translateChunk(
    language: string,
    chunk: [string, string][],
    tier: 'free' | 'premium' = 'free',
  ): Promise<Record<string, string>> {
    const payload = Object.fromEntries(chunk);

    const maxAttempts = tier === 'premium' ? 5 : 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        this.logger.log(`${language} Gemini attempt ${attempt}`);

        return await this.translateWithGemini(language, payload);
      } catch (error: any) {
        const message = error?.message || '';

        this.logger.warn(message);

        const quotaError =
          message.toLowerCase().includes('quota') ||
          message.includes('429') ||
          message.includes('rate limit');

        if (quotaError && process.env.OPENROUTER_API_KEY) {
          this.logger.warn('Gemini quota exceeded. Switching to OpenRouter...');

          try {
            return await this.translateWithOpenRouter(language, payload);
          } catch (openRouterError: any) {
            this.logger.error(openRouterError?.message);

            throw new Error(
              `Gemini quota exceeded and OpenRouter failed: ${openRouterError?.message}`,
            );
          }
        }

        if (attempt === maxAttempts) {
          throw error;
        }

        const backoff = tier === 'premium' ? attempt * 3000 : attempt * 10000;

        await this.sleep(backoff);
      }
    }

    throw new Error('Translation failed');
  }
}

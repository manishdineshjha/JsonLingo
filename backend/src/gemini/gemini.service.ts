import {
  Injectable,
  Logger,
} from '@nestjs/common';

@Injectable()
export class GeminiService {
  private readonly logger =
    new Logger(
      GeminiService.name,
    );

  private sleep(
    ms: number,
  ): Promise<void> {
    return new Promise(
      resolve =>
        setTimeout(resolve, ms),
    );
  }

  async translateChunk(
    language: string,
    chunk: [string, string][],
    tier: 'free' | 'premium' = 'free',
  ): Promise<
    Record<string, string>
  > {
    const payload =
      Object.fromEntries(chunk);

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

    const maxAttempts =
      tier === 'premium'
        ? 5
        : 3;

    for (
      let attempt = 1;
      attempt <= maxAttempts;
      attempt++
    ) {
      try {
        this.logger.log(
          `${language} attempt ${attempt}`,
        );

        const response =
          await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json',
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

        const data =
          await response.json();

        console.log(
          JSON.stringify(
            data,
            null,
            2,
          ),
        );

        if (!response.ok) {
          throw new Error(
            data?.error
              ?.message ||
              'Gemini request failed',
          );
        }

        const text =
          data?.candidates?.[0]
            ?.content?.parts?.[0]
            ?.text;

        if (!text) {
          throw new Error(
            'Gemini returned empty response',
          );
        }

        const cleaned =
          text
            .replace(
              /```json/g,
              '',
            )
            .replace(
              /```/g,
              '',
            )
            .trim();

        const parsed =
          JSON.parse(
            cleaned,
          );

        return parsed;
      } catch (
        error: any
      ) {
        this.logger.warn(
          `${language} failed attempt ${attempt}`,
        );

        this.logger.warn(
          error?.message,
        );

        if (
          attempt ===
          maxAttempts
        ) {
          throw error;
        }

        const backoff =
          tier === 'premium'
            ? attempt * 3000
            : attempt * 10000;

        this.logger.warn(
          `Retrying in ${backoff}ms`,
        );

        await this.sleep(
          backoff,
        );
      }
    }

    throw new Error(
      'Translation failed',
    );
  }
}
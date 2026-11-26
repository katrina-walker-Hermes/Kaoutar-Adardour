import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface AffirmationRequestBody {
  userName?: string;
  safetyPrioritized?: boolean;
  latestMoodState?: string;
  promptSummary?: string;
  previousAffirmation?: string;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/affirmation', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to generate AI reflections.',
      });
      return;
    }

    const body = (req.body ?? {}) as AffirmationRequestBody;
    const promptSummary = typeof body.promptSummary === 'string' ? body.promptSummary.trim() : '';
    const userName = typeof body.userName === 'string' ? body.userName.trim() : '';
    const safetyPrioritized = Boolean(body.safetyPrioritized);
    const previousAffirmation =
      typeof body.previousAffirmation === 'string' ? body.previousAffirmation.trim() : '';

    if (!promptSummary) {
      res.status(400).json({ error: 'Missing tracking context for affirmation generation.' });
      return;
    }

    const systemInstruction = [
      'You are a compassionate, trauma-informed companion inside Steady Horizon, a personal Bipolar Disorder Type 2 self-tracking app.',
      'Write a short, grounded, realistic daily affirmation (2 to 4 sentences) tailored specifically to the user’s logged state and recent context.',
      'Tone rules:',
      '- Warm, respectful, steady, and non-judgmental. Never toxic positivity, never dismissive, never overly cheery during lows or shocks.',
      '- If a user name is provided, weave it in naturally once without sounding robotic.',
      '- Honor physical health issues, cycle shifts, dietary boundaries, sleep, medication consistency, creative outlets, and seasonal patterns gently if present.',
      '- NEVER issue medical commands, change medication advice, or diagnose.',
      safetyPrioritized
        ? '- SAFETY PRIORITY ACTIVE: The user recently logged suicidal thoughts/attempts, self-harm thoughts/acts, severe depression, or a heavy emotional shock. Center emotional safety, nervous-system grounding, reaching out to a trusted person or support line, and taking things one small breath or hour at a time. Keep the groundingSuggestion concrete and sensory.'
        : '- Offer one gentle, practical groundingSuggestion suited to their current energy (e.g., resting, pacing stimulation during hypomania, hydrating, or taking a brief screen pause).',
      previousAffirmation
        ? `Avoid repeating the phrasing of the previous affirmation: "${previousAffirmation.slice(0, 200)}"`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const callModel = async () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Here is the user's current and recent Steady Horizon context:\n\n${promptSummary}\n\n${
            userName ? `Address ${userName} gently.` : 'Do not invent a name.'
          }`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                affirmation: {
                  type: Type.STRING,
                  description:
                    'A compassionate, grounded 2-4 sentence daily affirmation tailored to the user context.',
                },
                focusNote: {
                  type: Type.STRING,
                  description:
                    'A concise 1-sentence reflection explaining what pattern or feeling this affirmation is honoring today.',
                },
                groundingSuggestion: {
                  type: Type.STRING,
                  description:
                    'One gentle, concrete 1-sentence grounding or pacing step appropriate for today.',
                },
              },
              required: ['affirmation', 'focusNote', 'groundingSuggestion'],
            },
          },
        });

      let response;
      const retryDelays = [700];
      for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
        try {
          response = await callModel();
          break;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : '';
          const isTransient =
            msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
          if (!isTransient || attempt === retryDelays.length) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, retryDelays[attempt]));
        }
      }

      const rawText = (response?.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Received an empty response from the affirmation service.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        affirmation?: string;
        focusNote?: string;
        groundingSuggestion?: string;
      };

      res.json({
        affirmation: parsed.affirmation || '',
        focusNote: parsed.focusNote || '',
        groundingSuggestion: parsed.groundingSuggestion || '',
        safetyPrioritized,
        modelUsed: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const rawMessage =
        err instanceof Error ? err.message : 'Unable to generate affirmation right now.';
      let friendlyMessage = rawMessage;
      if (rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')) {
        friendlyMessage =
          'The reflection service is experiencing temporary high demand. Please try again in a moment.';
      } else if (rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED')) {
        friendlyMessage =
          'API permission denied. Please check GEMINI_API_KEY in Settings > Secrets.';
      } else if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        friendlyMessage =
          'Rate limit reached for the reflection service. Please wait a moment before trying again.';
      }
      const status =
        rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED')
          ? 403
          : rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')
            ? 429
            : rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')
              ? 503
              : 500;
      res.status(status).json({
        error: friendlyMessage,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Steady Horizon listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

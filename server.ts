import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { OFFERS_DB, PLACES_DB, TRAVEL_EDGES, UPCOMING_SATURDAY, formatPkr } from './src/shared/data';
import { replanForMiddayChange, runPlanningAgent } from './src/shared/agentEngine';
import type { AgentNarrative, LanguageCode, PlannerInput } from './src/shared/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Circuit breaker so rate-limited (429) or slow upstream calls never stall planner endpoints
let geminiCooldownUntil = 0;

function getGeminiClient(): GoogleGenAI | null {
  if (Date.now() < geminiCooldownUntil) {
    return null;
  }
  // Google Cloud Agent Platform (Vertex AI) via Application Default Credentials.
  // No Gemini API key is used in the deployed Cloud Run service.
  if (process.env.GOOGLE_GENAI_USE_ENTERPRISE === '1' && process.env.GOOGLE_CLOUD_PROJECT) {
    return new GoogleGenAI({
      enterprise: true,
      project: process.env.GOOGLE_CLOUD_PROJECT,
      location: process.env.GOOGLE_CLOUD_LOCATION || 'global',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' }, timeout: 4000 },
    } as any);
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 4000,
    },
  });
}

async function generateGeminiNarrative(
  mode: 'plan' | 'replan',
  language: LanguageCode,
  contextSummary: string,
): Promise<{ narrative: AgentNarrative | null; status: 'live' | 'skipped' | 'rate_limited' | 'error'; error?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      narrative: null,
      status: Date.now() < geminiCooldownUntil ? 'rate_limited' : 'skipped',
    };
  }

  try {
    const requestPromise = ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      generation_config: {
        thinking_level: 'minimal',
      },
      system_instruction: `You are the Peshawar Family Day Agent — warm, respectful, practical, and concise. Write strictly in ${language}. Never invent venues, prices, discounts, or times; use ONLY the exact facts provided. Return compact JSON with greeting, summary, recommendationNote, and approvalPrompt (1 short sentence each, family-friendly tone).`,
      input:
        mode === 'plan'
          ? `Create a warm ${language} family day intro and recommendation from these verified facts:\n${contextSummary}`
          : `Create a calm, reassuring ${language} midday rain-replan update from these verified facts:\n${contextSummary}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            greeting: { type: 'string' },
            summary: { type: 'string' },
            recommendationNote: { type: 'string' },
            approvalPrompt: { type: 'string' },
          },
          required: ['greeting', 'summary', 'recommendationNote', 'approvalPrompt'],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error('Narration request timed out')), 4500);
    });

    const response = await Promise.race([requestPromise, timeoutPromise]);
    const raw = response.output_text?.trim();
    if (!raw) {
      return { narrative: null, status: 'skipped' };
    }
    const parsed = JSON.parse(raw) as Partial<AgentNarrative>;
    if (!parsed.greeting || !parsed.summary || !parsed.recommendationNote || !parsed.approvalPrompt) {
      return { narrative: null, status: 'skipped' };
    }

    return {
      status: 'live',
      narrative: {
        greeting: parsed.greeting,
        summary: parsed.summary,
        recommendationNote: parsed.recommendationNote,
        approvalPrompt: parsed.approvalPrompt,
        isRtl: language === 'Urdu' || language === 'Pashto',
        source: 'gemini',
        modelNote: 'Narrated server-side by Gemini',
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Gemini service.';
    if (message.includes('429') || message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('quota')) {
      // Back off for 10 minutes after a quota limit error so no further calls hang
      geminiCooldownUntil = Date.now() + 10 * 60 * 1000;
      console.warn('[Gemini cooldown enabled: 429 rate limit]');
      return { narrative: null, status: 'rate_limited', error: 'Daily Gemini narration limit reached.' };
    }
    geminiCooldownUntil = Date.now() + 60 * 1000;
    console.warn('[Gemini narrative skipped]', message);
    return { narrative: null, status: 'error', error: message };
  }
}

function sanitizePlannerInput(body: Record<string, unknown>): PlannerInput {
  const familySize = Math.min(20, Math.max(1, Math.round(Number(body.familySize) || 5)));
  const budgetPkr = Math.min(20000, Math.max(500, Math.round(Number(body.budgetPkr) || 8000)));
  const childrenCount = Math.min(familySize, Math.max(0, Math.round(Number(body.childrenCount) || 0)));
  const allowedMobilities = ['low', 'medium', 'high'] as const;
  const grandparentMobility = allowedMobilities.includes(body.grandparentMobility as (typeof allowedMobilities)[number])
    ? (body.grandparentMobility as PlannerInput['grandparentMobility'])
    : 'low';
  const allowedFoods = ['traditional', 'chai_light', 'family_dining', 'any'] as const;
  const foodPreference = allowedFoods.includes(body.foodPreference as (typeof allowedFoods)[number])
    ? (body.foodPreference as PlannerInput['foodPreference'])
    : 'traditional';
  const startTime =
    typeof body.startTime === 'string' && /^\d{2}:\d{2}$/.test(body.startTime)
      ? body.startTime
      : '10:00';
  const tripDate =
    typeof body.tripDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.tripDate)
      ? body.tripDate
      : UPCOMING_SATURDAY;
  const allowedLanguages: LanguageCode[] = ['English', 'Urdu', 'Pashto', 'Roman Urdu'];
  const language = allowedLanguages.includes(body.language as LanguageCode)
    ? (body.language as LanguageCode)
    : 'English';

  return {
    familySize,
    budgetPkr,
    childrenCount,
    grandparentMobility,
    foodPreference,
    startTime,
    tripDate,
    language,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'peshawar-family-day-agent' });
  });

  app.get('/api/sources', (_req, res) => {
    res.json({
      places: PLACES_DB,
      offers: OFFERS_DB,
      travelEdges: TRAVEL_EDGES,
    });
  });

  // Fast, deterministic, never blocked by upstream LLM latency or 429 rate limits
  app.post('/api/agent/plan', (req, res) => {
    try {
      const input = sanitizePlannerInput((req.body ?? {}) as Record<string, unknown>);
      const result = runPlanningAgent(input);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to build family itinerary.';
      res.status(500).json({ error: message });
    }
  });

  // Fast, deterministic midday rain & early closure replanning
  app.post('/api/agent/replan', (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        input?: Record<string, unknown>;
        planId?: 'plan-a' | 'plan-b';
        allowBudgetTopUp?: boolean;
      };
      const input = sanitizePlannerInput(body.input ?? {});
      const planning = runPlanningAgent(input);
      const targetPlan =
        planning.plans.find((p) => p.id === body.planId) ??
        planning.plans.find((p) => p.id === planning.recommendedPlanId) ??
        planning.plans[0];

      const replan = replanForMiddayChange(targetPlan, input, {
        allowBudgetTopUp: Boolean(body.allowBudgetTopUp),
      });
      res.json(replan);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to rebuild afternoon schedule.';
      res.status(500).json({ error: message });
    }
  });

  // Optional non-blocking Gemini narration endpoint (server-side API key only, fast timeout + 429 circuit breaker)
  app.post('/api/agent/narrate', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        mode?: 'plan' | 'replan';
        input?: Record<string, unknown>;
        planId?: 'plan-a' | 'plan-b';
        allowBudgetTopUp?: boolean;
      };
      const mode = body.mode === 'replan' ? 'replan' : 'plan';
      const input = sanitizePlannerInput(body.input ?? {});
      const planning = runPlanningAgent(input);

      let context = '';
      if (mode === 'replan') {
        const targetPlan =
          planning.plans.find((p) => p.id === body.planId) ??
          planning.plans.find((p) => p.id === planning.recommendedPlanId) ??
          planning.plans[0];
        const rp = replanForMiddayChange(targetPlan, input, { allowBudgetTopUp: Boolean(body.allowBudgetTopUp) });
        context = [
          `Trigger: ${rp.triggerTitle} at ${rp.triggerTime}.`,
          `Changes: ${rp.changes.map((c) => `${c.kind.toUpperCase()} ${c.placeName} (${c.reason})`).join('; ')}.`,
          `Revised cost: ${formatPkr(rp.revisedPlan.finalCost)} (delta ${formatPkr(rp.costDelta)}), Budget remaining: ${formatPkr(rp.revisedPlan.budgetRemaining)}.`,
        ].join('\n');
      } else {
        const rec = planning.recommendedPlanId
          ? planning.plans.find((p) => p.id === planning.recommendedPlanId) ?? null
          : null;
        const alt = rec ? planning.plans.find((p) => p.id !== rec.id) ?? null : null;
        context = rec
          ? [
              `Family size: ${input.familySize}, Children: ${input.childrenCount}, Grandparent mobility: ${input.grandparentMobility}, Budget: ${formatPkr(input.budgetPkr)}, Date: ${planning.tripDayLabel}.`,
              `Recommended: ${rec.label} — Stops: ${rec.stops.map((s) => `${s.place.name} (${s.arrivalTime}-${s.departureTime})`).join(', ')}. Final: ${formatPkr(rec.finalCost)}, Remaining: ${formatPkr(rec.budgetRemaining)}. Transport excluded (est. ${formatPkr(rec.transportEstimateLow)}–${formatPkr(rec.transportEstimateHigh)}).`,
              alt ? `Alternative: ${alt.label} — Final: ${formatPkr(alt.finalCost)}.` : '',
            ].filter(Boolean).join('\n')
          : `Family size: ${input.familySize}, Budget: ${formatPkr(input.budgetPkr)}. NO plan fits within budget — explicitly advise raising budget or reducing party size; do NOT recommend an over-budget plan.`;
      }

      const out = await generateGeminiNarrative(mode, input.language, context);
      res.json(out);
    } catch {
      res.json({ narrative: null, status: 'skipped' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Peshawar Family Day Agent running at http://localhost:${PORT}`);
  });
}

startServer();

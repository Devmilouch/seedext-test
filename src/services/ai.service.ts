import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { analyzeOutputSchema, type AnalyzeOutput } from "../schemas/analyze.schema.js";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

const PROMPT = `You are a meeting transcript analyzer.

Analyze the following meeting transcript and return a JSON object with exactly these fields:

- "summary": A concise paragraph summarizing the key topics discussed and decisions made. Focus on outcomes, not on who said what.
- "actions": An array of specific, actionable items identified during the meeting. Each item should start with a verb and include the responsible person and deadline if mentioned (e.g. "John to finalize the API docs by Friday").
- "risks": An array of concerns, blockers, or uncertainties raised during the meeting that could impact progress. Include implicit risks if the context suggests them.

Respond in the same language as the transcript.
Respond ONLY with valid JSON. No markdown, no explanation, no wrapping.`;

export async function analyzeTranscript(text: string): Promise<AnalyzeOutput> {
  const result = await model.generateContent([PROMPT, `Here is the transcript:\n\n${text}`]);

  const raw = result.response.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("AI returned invalid JSON");
  }

  const validated = analyzeOutputSchema.safeParse(parsed);

  if (!validated.success) {
    throw new Error("AI response does not match expected schema");
  }

  return validated.data;
}

import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { analyzeOutputSchema, type AnalyzeOutput } from "../schemas/analyze.schema.js";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const PROMPT = `You are a meeting transcript analyzer. Given a transcript, return a JSON object with exactly these fields:
- "summary": a concise summary of the meeting (string)
- "actions": a list of action items identified (array of strings)
- "risks": a list of risks or concerns raised (array of strings)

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

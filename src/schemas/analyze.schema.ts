import { z } from "zod";

export const analyzeInputSchema = z.object({
  text: z
    .string({ message: "text is required" })
    .min(20, "text must be at least 20 characters long"),
});

export const analyzeOutputSchema = z.object({
  summary: z.string(),
  actions: z.array(z.string()),
  risks: z.array(z.string()),
});

export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;
export type AnalyzeOutput = z.infer<typeof analyzeOutputSchema>;

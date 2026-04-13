import type { Request, Response, NextFunction } from "express";
import { analyzeInputSchema } from "../schemas/analyze.schema.js";
import { analyzeTranscript } from "../services/ai.service.js";

export async function analyzeController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = analyzeInputSchema.safeParse(req.body);

    if (!input.success) {
      res.status(400).json({
        error: "Invalid input",
        details: input.error.issues,
      });
      return;
    }

    const result = await analyzeTranscript(input.data.text);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

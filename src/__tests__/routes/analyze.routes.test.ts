import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../app.js";

vi.mock("../../services/ai.service.js", () => ({
  analyzeTranscript: vi.fn(),
}));

import { analyzeTranscript } from "../../services/ai.service.js";

const mockedAnalyze = vi.mocked(analyzeTranscript);

describe("POST /api/analyze", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 400 when body is empty", async () => {
    const res = await request(app).post("/api/analyze").send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid input");
  });

  it("should return 400 when text is too short", async () => {
    const res = await request(app).post("/api/analyze").send({ text: "hello" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid input");
  });

  it("should return 400 when text is not a string", async () => {
    const res = await request(app).post("/api/analyze").send({ text: 123 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid input");
  });

  it("should return 200 with analysis when transcript is valid", async () => {
    const mockResponse = {
      summary: "Résumé de la réunion",
      actions: ["Action 1", "Action 2"],
      risks: ["Risque 1"],
    };

    mockedAnalyze.mockResolvedValueOnce(mockResponse);

    const res = await request(app)
      .post("/api/analyze")
      .send({
        text: "Ceci est un transcript de réunion suffisamment long pour passer la validation.",
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockResponse);
    expect(mockedAnalyze).toHaveBeenCalledOnce();
  });

  it("should return 500 when AI service fails", async () => {
    mockedAnalyze.mockRejectedValueOnce(new Error("AI returned invalid JSON"));

    const res = await request(app)
      .post("/api/analyze")
      .send({
        text: "Ceci est un transcript de réunion suffisamment long pour passer la validation.",
      });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal server error");
  });
});

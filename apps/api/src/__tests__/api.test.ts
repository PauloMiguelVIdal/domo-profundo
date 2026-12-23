import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

describe("@domo/api", () => {
  const app = createApp();

  it("returns ok on GET /health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("domo-profundo-api");
  });

  it("returns official defaults on GET /api/v1/config/defaults", async () => {
    const res = await request(app).get("/api/v1/config/defaults");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      newGame: {
        initialDay: 1,
        initialBalanceCents: "10000000",
        initialCompanyTierKey: "empreendimento_individual",
      },
      marketSettlementDays: 10,
      creditLimitMultipliers: {
        baixo: 0.1,
        medio: 0.2,
        alto: 0.3,
      },
    });
  });

  it("previews credit limit using official 0.1x / 0.2x / 0.3x multipliers", async () => {
    const res = await request(app)
      .post("/api/v1/banking/credit-limit/preview")
      .send({ patrimonioCents: "100000000", tier: "alto" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      patrimonioCents: "100000000",
      tier: "alto",
      multiplier: 0.3,
      creditLimitCents: "30000000",
    });
  });

  it("rejects invalid credit limit payloads with 400", async () => {
    const res = await request(app)
      .post("/api/v1/banking/credit-limit/preview")
      .send({ patrimonioCents: "-500", tier: "alto" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("VALIDATION_ERROR");
  });

  it("serves OpenAPI 3.1 JSON document", async () => {
    const res = await request(app).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.1.0");
    expect(res.body.paths["/health"]).toBeDefined();
  });
});

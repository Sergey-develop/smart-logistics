import { describe, expect, it } from "vitest";
import { buildSetBetSchema, type BetPriceLimits } from "../schema";

const baseLimits: BetPriceLimits = { min: 20000, max: 30000, step: 500, current: 30000, aucType: "Down" };

function firstError(schema: ReturnType<typeof buildSetBetSchema>, input: unknown): string | undefined {
  const result = schema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe("buildSetBetSchema", () => {
  it("requires a price", () => {
    const schema = buildSetBetSchema(baseLimits);
    expect(schema.safeParse({}).success).toBe(false);
  });

  it("rejects zero and negative prices", () => {
    const schema = buildSetBetSchema(baseLimits);
    expect(schema.safeParse({ price: 0 }).success).toBe(false);
    expect(schema.safeParse({ price: -100 }).success).toBe(false);
  });

  it("accepts a price that beats the current price by at least one step (Down auction)", () => {
    const schema = buildSetBetSchema(baseLimits);
    expect(schema.safeParse({ price: 29500 }).success).toBe(true);
  });

  it("rejects a price that doesn't improve on current by the required step (Down auction)", () => {
    const schema = buildSetBetSchema(baseLimits);
    const message = firstError(schema, { price: 29900 });
    expect(message).toMatch(/шаг/i);
  });

  it("rejects a price below the configured minimum", () => {
    const schema = buildSetBetSchema(baseLimits);
    const message = firstError(schema, { price: 15000 });
    expect(message).toMatch(/меньше/i);
  });

  it("rejects a price above the configured maximum for an Up auction", () => {
    const schema = buildSetBetSchema({ min: null, max: 30000, step: 500, current: 25000, aucType: "Up" });
    const message = firstError(schema, { price: 35000 });
    expect(message).toMatch(/больше/i);
  });

  it("requires an improving bid in the opposite direction for an Up auction", () => {
    const schema = buildSetBetSchema({ min: null, max: null, step: 500, current: 25000, aucType: "Up" });
    expect(schema.safeParse({ price: 25500 }).success).toBe(true);
    expect(schema.safeParse({ price: 25100 }).success).toBe(false);
  });

  it("requires an exact match to the fixed price for FixPrice auctions", () => {
    const schema = buildSetBetSchema({ min: null, max: null, step: null, current: 40000, aucType: "FixPrice" });
    expect(schema.safeParse({ price: 40000 }).success).toBe(true);
    expect(schema.safeParse({ price: 39000 }).success).toBe(false);
  });

  it("skips min/max/step checks entirely when those fields are absent from the DTO", () => {
    const schema = buildSetBetSchema({ min: null, max: null, step: null, current: null, aucType: "Request" });
    expect(schema.safeParse({ price: 1 }).success).toBe(true);
  });

  it("coerces a numeric string from the form input", () => {
    const schema = buildSetBetSchema({ min: null, max: null, step: null, current: null, aucType: "Request" });
    const result = schema.safeParse({ price: "1500" });
    expect(result.success).toBe(true);
  });
});

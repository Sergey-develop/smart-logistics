import { describe, expect, it } from "vitest";
import { dateOnlyToApiDateTime } from "../date";

describe("dateOnlyToApiDateTime", () => {
  it("matches the API's required pattern with an explicit numeric offset", () => {
    const pattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(([+-]\d{2}:\d{2})|Z)$/;
    expect(dateOnlyToApiDateTime("2026-05-26", "start")).toMatch(pattern);
    expect(dateOnlyToApiDateTime("2026-05-26", "end")).toMatch(pattern);
  });

  it("uses start-of-day for the 'start' boundary and end-of-day for 'end'", () => {
    const start = dateOnlyToApiDateTime("2026-05-26", "start");
    const end = dateOnlyToApiDateTime("2026-05-26", "end");
    expect(start).toContain("T00:00:00");
    expect(end).toContain("T23:59:59");
  });

  it("preserves the requested calendar date", () => {
    expect(dateOnlyToApiDateTime("2026-01-01", "start")).toContain("2026-01-01T");
  });
});

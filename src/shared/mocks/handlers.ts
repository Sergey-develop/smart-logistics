import { http, HttpResponse } from "msw";
import type { AuctionListRequest } from "@/entities/auction/model/types";
import type { SetBetRequest } from "@/entities/bet/model/types";
import { getAuction, listAuctions, listBets, setBet } from "./db";
import { MockNotFoundError, MockValidationError } from "./errors";
import type { ProblemDetailBody, ValidationProblemBody } from "@/shared/api/http-client";

const problemJson = (status: number, body: ProblemDetailBody | ValidationProblemBody) =>
  HttpResponse.json(body, { status, headers: { "Content-Type": "application/problem+json" } });

function handleKnownError(error: unknown) {
  if (error instanceof MockNotFoundError) {
    return problemJson(404, { code: "resource_not_found", title: "Не найдено", message: error.message });
  }
  if (error instanceof MockValidationError) {
    const body: ValidationProblemBody = {
      code: "validation_failed",
      title: "Ошибка валидации",
      message: error.message,
      errors: error.errors,
    };
    return problemJson(422, body);
  }
  throw error;
}

export const handlers = [
  http.post("/api/v1/auctions/list", async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as AuctionListRequest;
    return HttpResponse.json(listAuctions(body ?? {}));
  }),

  http.get("/api/v1/auctions/:auctionUuid", ({ params }) => {
    const auctionUuid = params.auctionUuid as string;
    try {
      return HttpResponse.json(getAuction(auctionUuid));
    } catch (error) {
      return handleKnownError(error);
    }
  }),

  http.get("/api/v1/auctions/:auctionUuid/bets", ({ params, request }) => {
    const auctionUuid = params.auctionUuid as string;
    const url = new URL(request.url);
    const all = url.searchParams.get("all") === "true";
    try {
      return HttpResponse.json({ bets: listBets(auctionUuid, all) });
    } catch (error) {
      return handleKnownError(error);
    }
  }),

  http.post("/api/v1/auctions/:auctionUuid/bets", async ({ params, request }) => {
    const auctionUuid = params.auctionUuid as string;
    const payload = (await request.json().catch(() => ({}))) as SetBetRequest;
    try {
      const result = setBet(auctionUuid, payload);
      return HttpResponse.json(result);
    } catch (error) {
      return handleKnownError(error);
    }
  }),
];

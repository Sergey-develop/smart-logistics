import { z } from "zod";

export const AUC_TYPE_VALUES = ["Request", "Up", "Down", "FixPrice"] as const;
export const TRADING_STATUS_VALUES = [
  "NotParticipating",
  "Leading",
  "Losing",
  "OnPending",
  "Confirmed",
  "ChoosingWinner",
  "Winner",
  "Accepted",
] as const;

/**
 * Every field has a `.catch()` fallback so a malformed or hand-edited URL never
 * throws during navigation — it just falls back to a safe default silently.
 */
export const auctionsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  perPage: z.coerce.number().int().min(1).max(100).catch(20),

  cargoNum: z
    .string()
    .trim()
    .min(1)
    .optional()
    .catch(undefined),

  aucType: z.array(z.enum(AUC_TYPE_VALUES)).min(1).optional().catch(undefined),
  statuses: z.array(z.coerce.number().int().min(1).max(7)).min(1).optional().catch(undefined),
  status: z.array(z.enum(TRADING_STATUS_VALUES)).min(1).optional().catch(undefined),

  loadCity: z.string().trim().min(1).optional().catch(undefined),
  unloadCity: z.string().trim().min(1).optional().catch(undefined),

  loadDateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
  loadDateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),

  isAvailable: z.coerce.boolean().optional().catch(undefined),
  isBidder: z.coerce.boolean().optional().catch(undefined),

  priceFrom: z.coerce.number().min(0).optional().catch(undefined),
  priceTo: z.coerce.number().min(0).optional().catch(undefined),
});

export type AuctionsSearchParams = z.infer<typeof auctionsSearchSchema>;

export const DEFAULT_AUCTIONS_SEARCH: AuctionsSearchParams = {
  page: 1,
  perPage: 20,
};

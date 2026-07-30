import { z } from "zod";
import type { AuctionType } from "@/entities/auction/model/types";

export interface BetPriceLimits {
  min: number | null;
  max: number | null;
  step: number | null;
  current: number | null;
  aucType: AuctionType;
}

const ASCENDING_BETTER_TYPES: AuctionType[] = ["Down", "Request"];

/**
 * Builds a per-auction Zod schema so the form can enforce the same min/max/step
 * (and fixed-price) rules the mock backend enforces, with a friendly message.
 */
export function buildSetBetSchema(limits: BetPriceLimits) {
  return z
    .object({
      price: z.coerce
        .number({ invalid_type_error: "Введите цену", required_error: "Цена обязательна" })
        .gt(0, "Цена должна быть больше 0"),
    })
    .superRefine((values, ctx) => {
      const { price } = values;
      const { min, max, step, current, aucType } = limits;

      if (aucType === "FixPrice") {
        if (current !== null && price !== current) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["price"],
            message: `Цена должна быть равна фиксированной цене ${current}`,
          });
        }
        return;
      }

      if (min !== null && price < min) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["price"], message: `Цена не может быть меньше ${min}` });
      }
      if (max !== null && price > max) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["price"], message: `Цена не может быть больше ${max}` });
      }

      if (current !== null && step !== null) {
        const ascending = ASCENDING_BETTER_TYPES.includes(aucType);
        const improvement = ascending ? current - price : price - current;
        if (improvement < step) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["price"],
            message: `Ставка должна улучшать текущую цену минимум на шаг ${step}`,
          });
        }
      }
    });
}

export type SetBetFormValues = { price: number };

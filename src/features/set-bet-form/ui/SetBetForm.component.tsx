import type { AuctionShowTrading, AuctionType } from "@/entities/auction/model/types";
import { formatCurrency } from "@/shared/lib/format";
import { Button } from "@/shared/ui/Button.component";
import { Field } from "@/shared/ui/Field.component";
import { Input } from "@/shared/ui/Input.component";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { useSetBetForm } from "../model/useSetBetForm";

interface SetBetFormProps {
  auctionUuid: string;
  aucType: AuctionType;
  trading: AuctionShowTrading;
  onSuccess: () => void;
}

export function SetBetForm({ auctionUuid, aucType, trading, onSuccess }: SetBetFormProps) {
  const { price } = trading;
  const { form, onSubmit, isSubmitting } = useSetBetForm({
    auctionUuid,
    limits: { min: price.min, max: price.max, step: price.step, current: price.current, aucType },
    onSuccess,
  });

  if (!trading.can_set_bet) {
    return (
      <StateBlock
        icon="🚫"
        title="Ставки в этом аукционе недоступны"
        description="Организатор закрыл приём ставок или аукцион уже завершён."
      />
    );
  }

  return (
    <form className="surface set-bet-form" onSubmit={onSubmit}>
      <dl className="detail-kv">
        <div>
          <dt>Текущая цена</dt>
          <dd>{formatCurrency(price.current)}</dd>
        </div>
        <div>
          <dt>Доступная цена</dt>
          <dd>{formatCurrency(price.available)}</dd>
        </div>
        {price.min != null && (
          <div>
            <dt>Минимум</dt>
            <dd>{formatCurrency(price.min)}</dd>
          </div>
        )}
        {price.max != null && (
          <div>
            <dt>Максимум</dt>
            <dd>{formatCurrency(price.max)}</dd>
          </div>
        )}
        {price.step != null && (
          <div>
            <dt>Шаг ставки</dt>
            <dd>{formatCurrency(price.step)}</dd>
          </div>
        )}
      </dl>

      <Field
        label="Ваша цена, ₽"
        htmlFor="bet-price"
        error={form.formState.errors.price?.message}
        hint={
          price.available != null
            ? `Подсказка: доступная цена — ${formatCurrency(price.available)}${
                price.step != null ? `, шаг — ${formatCurrency(price.step)}` : ""
              }`
            : undefined
        }
      >
        <Input
          id="bet-price"
          type="number"
          step="any"
          invalid={Boolean(form.formState.errors.price)}
          {...form.register("price")}
        />
      </Field>

      <Button type="submit" variant="primary" block disabled={isSubmitting}>
        {isSubmitting ? "Отправка…" : trading.your.bet ? "Изменить ставку" : "Сделать ставку"}
      </Button>
    </form>
  );
}

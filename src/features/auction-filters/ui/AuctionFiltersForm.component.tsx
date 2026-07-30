import { useState } from "react";
import { AUCTION_STATUS_NUMERIC_OPTIONS, AUCTION_TYPE_OPTIONS, TRADING_STATUS_OPTIONS } from "@/entities/auction/lib/enums";
import { CITIES } from "@/shared/lib/cities";
import { Button } from "@/shared/ui/Button.component";
import { CheckboxGroup } from "@/shared/ui/CheckboxGroup.component";
import { Field } from "@/shared/ui/Field.component";
import { Input } from "@/shared/ui/Input.component";
import type { AuctionsSearchParams } from "../model/search-schema";

interface AuctionFiltersFormProps {
  initialValues: AuctionsSearchParams;
  onApply: (values: Partial<AuctionsSearchParams>) => void;
  onReset: () => void;
}

type Draft = Omit<AuctionsSearchParams, "page" | "perPage">;

function toDraft(values: AuctionsSearchParams): Draft {
  return {
    cargoNum: values.cargoNum,
    aucType: values.aucType,
    statuses: values.statuses,
    status: values.status,
    loadCity: values.loadCity,
    unloadCity: values.unloadCity,
    loadDateFrom: values.loadDateFrom,
    loadDateTo: values.loadDateTo,
    isAvailable: values.isAvailable,
    isBidder: values.isBidder,
    priceFrom: values.priceFrom,
    priceTo: values.priceTo,
  };
}

export function AuctionFiltersForm({ initialValues, onApply, onReset }: AuctionFiltersFormProps) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initialValues));

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onApply(draft);
  };

  const handleReset = () => {
    setDraft({});
    onReset();
  };

  return (
    <form className="filters-panel" onSubmit={handleSubmit}>
      <Field label="Номер заявки" htmlFor="cargo-num">
        <Input
          id="cargo-num"
          placeholder="00000001059"
          value={draft.cargoNum ?? ""}
          onChange={(e) => update("cargoNum", e.target.value || undefined)}
        />
      </Field>

      <div className="filters-panel__group">
        <span className="filters-panel__group-title">Тип аукциона</span>
        <CheckboxGroup
          name="aucType"
          options={AUCTION_TYPE_OPTIONS}
          value={draft.aucType ?? []}
          onChange={(value) => update("aucType", value.length ? value : undefined)}
        />
      </div>

      <div className="filters-panel__group">
        <span className="filters-panel__group-title">Статус аукциона</span>
        <CheckboxGroup
          name="statuses"
          options={AUCTION_STATUS_NUMERIC_OPTIONS}
          value={draft.statuses ?? []}
          onChange={(value) => update("statuses", value.length ? value : undefined)}
        />
      </div>

      <div className="filters-panel__group">
        <span className="filters-panel__group-title">Мой торговый статус</span>
        <CheckboxGroup
          name="status"
          options={TRADING_STATUS_OPTIONS}
          value={draft.status ?? []}
          onChange={(value) => update("status", value.length ? value : undefined)}
        />
      </div>

      <Field label="Город погрузки" htmlFor="load-city">
        <Input
          id="load-city"
          list="cities-dict"
          placeholder="Выберите город"
          value={draft.loadCity ?? ""}
          onChange={(e) => update("loadCity", e.target.value || undefined)}
        />
      </Field>

      <Field label="Город выгрузки" htmlFor="unload-city">
        <Input
          id="unload-city"
          list="cities-dict"
          placeholder="Выберите город"
          value={draft.unloadCity ?? ""}
          onChange={(e) => update("unloadCity", e.target.value || undefined)}
        />
      </Field>

      <datalist id="cities-dict">
        {CITIES.map((city) => (
          <option key={city.gcId} value={city.name} />
        ))}
      </datalist>

      <div className="filters-panel__group">
        <span className="filters-panel__group-title">Дата погрузки</span>
        <div className="filters-panel__range">
          <Input
            type="date"
            aria-label="Дата погрузки от"
            value={draft.loadDateFrom ?? ""}
            onChange={(e) => update("loadDateFrom", e.target.value || undefined)}
          />
          <span>—</span>
          <Input
            type="date"
            aria-label="Дата погрузки до"
            value={draft.loadDateTo ?? ""}
            onChange={(e) => update("loadDateTo", e.target.value || undefined)}
          />
        </div>
      </div>

      <div className="filters-panel__group">
        <span className="filters-panel__group-title">Цена, ₽</span>
        <div className="filters-panel__range">
          <Input
            type="number"
            min={0}
            aria-label="Цена от"
            placeholder="от"
            value={draft.priceFrom ?? ""}
            onChange={(e) => update("priceFrom", e.target.value ? Number(e.target.value) : undefined)}
          />
          <span>—</span>
          <Input
            type="number"
            min={0}
            aria-label="Цена до"
            placeholder="до"
            value={draft.priceTo ?? ""}
            onChange={(e) => update("priceTo", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={draft.isAvailable ?? false}
          onChange={(e) => update("isAvailable", e.target.checked || undefined)}
        />
        Только доступные для ставки
      </label>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={draft.isBidder ?? false}
          onChange={(e) => update("isBidder", e.target.checked || undefined)}
        />
        Я участвую
      </label>

      <div className="filters-panel__actions">
        <Button type="submit" variant="primary" block>
          Применить
        </Button>
        <Button type="button" variant="secondary" onClick={handleReset}>
          Сбросить
        </Button>
      </div>
    </form>
  );
}

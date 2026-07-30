import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useAuctionDetailQuery } from "@/entities/auction/model/queries";
import { computeAuctionPrimaryAction } from "@/entities/auction/lib/mappers";
import { AUCTION_STATUS_LABELS, AUCTION_TYPE_LABELS, TRADING_STATUS_LABELS, auctionStatusTone, tradingStatusTone } from "@/entities/auction/lib/enums";
import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/Badge.component";
import { Button } from "@/shared/ui/Button.component";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { Skeleton } from "@/shared/ui/Skeleton.component";
import { Tabs } from "@/shared/ui/Tabs.component";
import { ApiError } from "@/shared/api/http-client";
import { BetsList } from "@/widgets/bets-list/BetsList.component";

function DetailSkeleton() {
  return (
    <div className="container">
      <Skeleton height={28} width={280} />
      <div style={{ marginTop: 16 }}>
        <Skeleton height={160} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Skeleton height={220} />
      </div>
    </div>
  );
}

export function AuctionDetailPage() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid" });
  const { tab } = useSearch({ from: "/auctions/$auctionUuid" });
  const navigate = useNavigate({ from: "/auctions/$auctionUuid" });
  const { data, isLoading, isError, error, refetch } = useAuctionDetailQuery(auctionUuid);

  if (isLoading) return <DetailSkeleton />;

  if (isError || !data) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="container">
        <StateBlock
          icon={notFound ? "🔍" : "⚠️"}
          title={notFound ? "Аукцион не найден" : "Не удалось загрузить аукцион"}
          description={error instanceof ApiError ? error.message : undefined}
          action={
            notFound ? (
              <Link to="/auctions">
                <Button variant="secondary">К списку аукционов</Button>
              </Link>
            ) : (
              <Button variant="secondary" onClick={() => refetch()}>
                Повторить
              </Button>
            )
          }
        />
      </div>
    );
  }

  const { main, organizer, contacts, cargo, trading, payment, routes, assembly } = data;
  const primaryAction = computeAuctionPrimaryAction(trading);
  const hideContacts = trading.hide_points_address_and_contacts;

  return (
    <div className="container detail-page">
      <div className="detail-page__header">
        <div>
          <h1 className="detail-page__title">Заявка № {main.cargo_num}</h1>
          <div className="detail-page__badges">
            <Badge tone="neutral">{AUCTION_TYPE_LABELS[main.auc_type]}</Badge>
            <Badge tone={auctionStatusTone(trading.status)}>{AUCTION_STATUS_LABELS[trading.status]}</Badge>
            {trading.status_mobile !== "NotParticipating" && (
              <Badge tone={tradingStatusTone(trading.status_mobile)}>{TRADING_STATUS_LABELS[trading.status_mobile]}</Badge>
            )}
          </div>
        </div>

        {primaryAction.kind === "disabled" ? (
          <Button variant="secondary" disabled>
            {primaryAction.label}
          </Button>
        ) : primaryAction.kind === "view-bets" ? (
          <Button variant="secondary" onClick={() => navigate({ search: { tab: "bets" } })}>
            {primaryAction.label}
          </Button>
        ) : (
          <Link to="/auctions/$auctionUuid/bet" params={{ auctionUuid }}>
            <Button variant="primary">{primaryAction.label}</Button>
          </Link>
        )}
      </div>

      <Tabs
        items={[
          { value: "overview", label: "Обзор" },
          { value: "bets", label: "Ставки" },
        ]}
        value={tab}
        onChange={(value) => navigate({ search: { tab: value as "overview" | "bets" } })}
      />

      <div style={{ marginTop: 20 }}>
        {tab === "bets" ? (
          <BetsList auctionUuid={auctionUuid} hideBetsHistory={trading.hide_bets_history} />
        ) : (
          <div className="detail-page__grid">
            <div className="detail-page__main">
              <section className="surface detail-section">
                <h2 className="detail-section__title">Маршрут</h2>
                <div className="detail-route">
                  {routes.map((point) => (
                    <div className="detail-route__point" key={point.row_num}>
                      <div className="detail-route__op">{point.op_type === "Loading" ? "Погрузка" : "Выгрузка"}</div>
                      <div className="detail-route__city">{point.location.city_name}</div>
                      {!hideContacts && point.location.loading_address && (
                        <div className="detail-route__address">{point.location.loading_address}</div>
                      )}
                      <div className="detail-route__date">{formatDateTime(point.start_date)}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="surface detail-section">
                <h2 className="detail-section__title">Груз и требования к ТС</h2>
                <dl className="detail-kv">
                  <div>
                    <dt>Груз</dt>
                    <dd>{routes[0]?.cargo.name ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>Вес / Объём</dt>
                    <dd>
                      {routes[0]?.cargo.weight ?? "—"} т / {routes[0]?.cargo.volume ?? "—"} м³
                    </dd>
                  </div>
                  <div>
                    <dt>Тип кузова</dt>
                    <dd>{cargo.body_type}</dd>
                  </div>
                  <div>
                    <dt>Количество ТС</dt>
                    <dd>{formatNumber(cargo.truck_count)}</dd>
                  </div>
                  <div>
                    <dt>Расстояние</dt>
                    <dd>{cargo.distance != null ? formatNumber(cargo.distance, "км") : "—"}</dd>
                  </div>
                  {!trading.no_view_cargo_price && (
                    <div>
                      <dt>Цена груза</dt>
                      <dd>{formatCurrency(Number(cargo.price))}</dd>
                    </div>
                  )}
                  {cargo.car && (
                    <>
                      <div>
                        <dt>Требуемый ТС</dt>
                        <dd>{cargo.car.type}</dd>
                      </div>
                      <div>
                        <dt>Габариты кузова</dt>
                        <dd>
                          {cargo.car.length ?? "—"}×{cargo.car.width ?? "—"}×{cargo.car.height ?? "—"} м
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
              </section>

              <section className="surface detail-section">
                <h2 className="detail-section__title">Условия оплаты</h2>
                <dl className="detail-kv">
                  <div>
                    <dt>Форма оплаты</dt>
                    <dd>{payment.form}</dd>
                  </div>
                  <div>
                    <dt>Отсрочка</dt>
                    <dd>{payment.delay != null ? `${payment.delay} дн.` : "—"}</dd>
                  </div>
                  <div>
                    <dt>Условие оплаты</dt>
                    <dd>{payment.condition ?? "—"}</dd>
                  </div>
                </dl>
              </section>

              {assembly.num && (
                <section className="surface detail-section">
                  <h2 className="detail-section__title">Сборный груз</h2>
                  <dl className="detail-kv">
                    <div>
                      <dt>Номер сборки</dt>
                      <dd>{assembly.num}</dd>
                    </div>
                    <div>
                      <dt>Дата</dt>
                      <dd>{formatDate(assembly.date)}</dd>
                    </div>
                  </dl>
                </section>
              )}
            </div>

            <aside className="detail-page__side">
              <section className="surface detail-section">
                <h2 className="detail-section__title">Организатор</h2>
                <dl className="detail-kv">
                  <div>
                    <dt>Компания</dt>
                    <dd>{organizer.organization_name}</dd>
                  </div>
                  <div>
                    <dt>ИНН / КПП</dt>
                    <dd>
                      {organizer.organization_inn} / {organizer.organization_kpp}
                    </dd>
                  </div>
                </dl>
                {!hideContacts && contacts.length > 0 && (
                  <ul className="detail-contacts">
                    {contacts.map((contact, index) => (
                      <li key={index}>
                        {contact.name ? <div>{contact.name}</div> : null}
                        {contact.phone ? <div>{contact.phone}</div> : null}
                        {contact.email ? <div>{contact.email}</div> : null}
                      </li>
                    ))}
                  </ul>
                )}
                {hideContacts && <div className="detail-section__note">Контакты скрыты организатором</div>}
              </section>

              <section className="surface detail-section">
                <h2 className="detail-section__title">Параметры торгов</h2>
                <dl className="detail-kv">
                  <div>
                    <dt>Текущая цена</dt>
                    <dd className="detail-kv__accent">{formatCurrency(trading.price.current)}</dd>
                  </div>
                  <div>
                    <dt>Доступная цена</dt>
                    <dd>{formatCurrency(trading.price.available)}</dd>
                  </div>
                  <div>
                    <dt>Мин / Макс</dt>
                    <dd>
                      {formatCurrency(trading.price.min)} / {formatCurrency(trading.price.max)}
                    </dd>
                  </div>
                  <div>
                    <dt>Шаг ставки</dt>
                    <dd>{formatCurrency(trading.price.step)}</dd>
                  </div>
                  <div>
                    <dt>Цена за км</dt>
                    <dd>{formatCurrency(trading.price.price_per_km, { fraction: true })}</dd>
                  </div>
                  <div>
                    <dt>Начало / окончание торгов</dt>
                    <dd>
                      {formatDateTime(trading.start_time)} — {formatDateTime(trading.stop_time)}
                    </dd>
                  </div>
                </dl>

                <div className="detail-section__note">
                  {trading.your.bet ? (
                    <>
                      Ваша ставка: <strong>{formatCurrency(trading.your.last_bet)}</strong>
                      {trading.your.win && <Badge tone="success">Победа</Badge>}
                    </>
                  ) : (
                    "У вас пока нет ставки в этом аукционе."
                  )}
                </div>
              </section>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

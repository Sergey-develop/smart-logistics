import { useBetListQuery } from "@/entities/bet/model/queries";
import { countBetParticipants, mapBetItemToViewModel } from "@/entities/bet/lib/mappers";
import { formatCurrency, formatDateTime } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/Badge.component";
import { Skeleton } from "@/shared/ui/Skeleton.component";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { Button } from "@/shared/ui/Button.component";
import { ApiError } from "@/shared/api/http-client";

interface BetsListProps {
  auctionUuid: string;
  hideBetsHistory: boolean;
}

export function BetsList({ auctionUuid, hideBetsHistory }: BetsListProps) {
  const { data, isLoading, isError, error, refetch } = useBetListQuery(auctionUuid, false);

  if (hideBetsHistory) {
    return (
      <StateBlock
        icon="🔒"
        title="История ставок скрыта организатором"
        description="Организатор аукциона ограничил видимость чужих ставок."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="bets-list">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} height={56} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <StateBlock
        icon="⚠️"
        title="Не удалось загрузить ставки"
        description={error instanceof ApiError ? error.message : undefined}
        action={
          <Button variant="secondary" onClick={() => refetch()}>
            Повторить
          </Button>
        }
      />
    );
  }

  const bets = data?.bets ?? [];

  if (bets.length === 0) {
    return <StateBlock icon="📭" title="Ставок пока нет" description="Как только появятся ставки, они отобразятся здесь." />;
  }

  const participants = countBetParticipants(bets);
  const viewModels = bets.map(mapBetItemToViewModel).sort((a, b) => (a.place ?? Infinity) - (b.place ?? Infinity));

  return (
    <div className="bets-list">
      <div className="bets-list__summary">Участников: {participants}</div>
      <div className="bets-table-wrap">
        <table className="bets-table">
          <thead>
            <tr>
              <th>Место</th>
              <th>Перевозчик</th>
              <th>Цена с НДС</th>
              <th>Цена без НДС</th>
              <th>Дата</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {viewModels.map((bet) => (
              <tr key={bet.id} className={bet.isCancelled ? "bets-table__row--cancelled" : ""}>
                <td>{bet.place ?? "—"}</td>
                <td>
                  <div>{bet.carrierName}</div>
                  <div className="bets-table__inn">ИНН {bet.carrierInn}</div>
                </td>
                <td>{formatCurrency(bet.priceWithVat)}</td>
                <td>{formatCurrency(bet.priceNoVat)}</td>
                <td>{formatDateTime(bet.createdAt)}</td>
                <td>
                  {bet.isWin && <Badge tone="success">Победитель</Badge>}
                  {bet.isCancelled && (
                    <Badge tone="danger">Отменена{bet.cancelReason ? `: ${bet.cancelReason}` : ""}</Badge>
                  )}
                  {!bet.isWin && !bet.isCancelled && <Badge tone="neutral">Активна</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

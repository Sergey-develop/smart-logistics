import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useAuctionDetailQuery } from "@/entities/auction/model/queries";
import { AUCTION_TYPE_LABELS } from "@/entities/auction/lib/enums";
import { formatCurrency } from "@/shared/lib/format";
import { Button } from "@/shared/ui/Button.component";
import { Skeleton } from "@/shared/ui/Skeleton.component";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { ApiError } from "@/shared/api/http-client";
import { SetBetForm } from "@/features/set-bet-form/ui/SetBetForm.component";

export function AuctionBetPage() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid/bet" });
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useAuctionDetailQuery(auctionUuid);

  const goToDetail = () => navigate({ to: "/auctions/$auctionUuid", params: { auctionUuid } });

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="bet-page__back">
        <Link to="/auctions/$auctionUuid" params={{ auctionUuid }}>
          ← Назад к аукциону
        </Link>
      </div>

      {isLoading && <Skeleton height={280} />}

      {isError && !isLoading && (
        <StateBlock
          icon="⚠️"
          title="Не удалось загрузить аукцион"
          description={error instanceof ApiError ? error.message : undefined}
        />
      )}

      {data && (
        <>
          <h1 className="detail-page__title">
            Ставка по заявке № {data.main.cargo_num} · {AUCTION_TYPE_LABELS[data.main.auc_type]}
          </h1>
          <p style={{ color: "var(--color-text-muted)", marginTop: -8, marginBottom: 16 }}>
            {data.routes[0]?.location.city_name} → {data.routes[data.routes.length - 1]?.location.city_name} · текущая
            цена {formatCurrency(data.trading.price.current)}
          </p>
          <SetBetForm auctionUuid={auctionUuid} aucType={data.main.auc_type} trading={data.trading} onSuccess={goToDetail} />

          <div style={{ marginTop: 16 }}>
            <Button variant="ghost" onClick={goToDetail}>
              Отмена
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

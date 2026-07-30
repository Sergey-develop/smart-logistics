import { Link } from "@tanstack/react-router";
import type { AuctionCardViewModel } from "@/entities/auction/lib/mappers";
import { auctionStatusTone, tradingStatusTone } from "@/entities/auction/lib/enums";
import { Badge } from "@/shared/ui/Badge.component";
import { Button } from "@/shared/ui/Button.component";
import { formatCurrency, formatDate, formatNumber } from "@/shared/lib/format";

interface AuctionCardProps {
  auction: AuctionCardViewModel;
}

export function AuctionCard({ auction }: AuctionCardProps) {
  return (
    <article className="surface auction-card">
      <div className="auction-card__top">
        <div className="auction-card__badges">
          <Badge tone="neutral">{auction.aucTypeLabel}</Badge>
          <Badge tone={auctionStatusTone(auction.status)}>{auction.statusLabel}</Badge>
          {auction.userStatus !== "NotParticipating" && (
            <Badge tone={tradingStatusTone(auction.userStatus)}>{auction.userStatusLabel}</Badge>
          )}
        </div>
        <span className="auction-card__cargo-num">№ {auction.cargoNum}</span>
      </div>

      <div className="auction-card__route">
        <div className="auction-card__route-point">
          <span className="auction-card__route-city">{auction.loadCity}</span>
          <span className="auction-card__route-date">{formatDate(auction.loadDate)}</span>
        </div>
        <span className="auction-card__route-arrow" aria-hidden="true">
          →
        </span>
        <div className="auction-card__route-point">
          <span className="auction-card__route-city">{auction.unloadCity}</span>
          <span className="auction-card__route-date">{formatDate(auction.unloadDate)}</span>
        </div>
      </div>

      <div className="auction-card__cargo">
        <span>{auction.cargoName}</span>
        <span>{formatNumber(auction.cargoWeight, "т")}</span>
        <span>{formatNumber(auction.cargoVolume, "м³")}</span>
        <span>{auction.bodyType}</span>
      </div>

      <div className="auction-card__bottom">
        <div className="auction-card__price">
          <span className="auction-card__price-value">{formatCurrency(auction.currentPrice)}</span>
          {auction.pricePerKm != null && (
            <span className="auction-card__price-per-km">{formatCurrency(auction.pricePerKm, { fraction: true })}/км</span>
          )}
          {auction.hasMyBet && <Badge tone="warning">Моя ставка есть</Badge>}
        </div>

        {auction.primaryAction.kind === "disabled" && (
          <Button variant="secondary" size="sm" disabled>
            {auction.primaryAction.label}
          </Button>
        )}
        {auction.primaryAction.kind === "view-bets" && (
          <Link to="/auctions/$auctionUuid" params={{ auctionUuid: auction.auctionUuid }} search={{ tab: "bets" }}>
            <Button variant="secondary" size="sm">
              {auction.primaryAction.label}
            </Button>
          </Link>
        )}
        {(auction.primaryAction.kind === "make-bet" || auction.primaryAction.kind === "change-bet") && (
          <Link to="/auctions/$auctionUuid/bet" params={{ auctionUuid: auction.auctionUuid }}>
            <Button variant="primary" size="sm">
              {auction.primaryAction.label}
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
}

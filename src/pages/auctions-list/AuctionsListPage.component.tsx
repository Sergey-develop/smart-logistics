import { mapAuctionListItemToCardViewModel } from "@/entities/auction/lib/mappers";
import { useAuctionListQuery } from "@/entities/auction/model/queries";
import { buildAuctionListRequest } from "@/features/auction-filters/lib/build-list-request";
import { useAuctionFilters } from "@/features/auction-filters/model/use-auction-filters";
import { AuctionCard } from "@/widgets/auction-card/AuctionCard.component";
import { FiltersPanel } from "@/widgets/filters-panel/FiltersPanel.component";
import { Pagination } from "@/shared/ui/Pagination.component";
import { Skeleton } from "@/shared/ui/Skeleton.component";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { Button } from "@/shared/ui/Button.component";
import { ApiError } from "@/shared/api/http-client";

function AuctionCardSkeleton() {
  return (
    <div className="surface auction-card">
      <Skeleton width={180} height={20} />
      <Skeleton width="60%" height={16} />
      <Skeleton width="100%" height={40} />
      <Skeleton width="40%" height={24} />
    </div>
  );
}

export function AuctionsListPage() {
  const { search, setPage } = useAuctionFilters();
  const request = buildAuctionListRequest(search);
  const { data, isLoading, isError, error, refetch, isFetching } = useAuctionListQuery(request);

  return (
    <div className="container auctions-page">
      <FiltersPanel />

      <section>
        <div className="auctions-page__toolbar">
          <span className="auctions-page__count">
            {data ? `Найдено аукционов: ${data.meta.total}` : isLoading ? "Загрузка…" : null}
          </span>
        </div>

        {isLoading && (
          <div className="auctions-list">
            {Array.from({ length: 6 }).map((_, index) => (
              <AuctionCardSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <StateBlock
            icon="⚠️"
            title="Не удалось загрузить список аукционов"
            description={error instanceof ApiError ? error.message : "Попробуйте повторить запрос позже."}
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Повторить
              </Button>
            }
          />
        )}

        {!isLoading && !isError && data && data.data.length === 0 && (
          <StateBlock icon="📭" title="Ничего не найдено" description="Измените фильтры и попробуйте снова." />
        )}

        {!isLoading && !isError && data && data.data.length > 0 && (
          <>
            <div className="auctions-list" style={{ opacity: isFetching ? 0.6 : 1 }}>
              {data.data.map((item) => (
                <AuctionCard key={item.main.order_uid} auction={mapAuctionListItemToCardViewModel(item)} />
              ))}
            </div>
            <div style={{ marginTop: 24 }}>
              <Pagination currentPage={data.meta.current_page} lastPage={data.meta.last_page} onPageChange={setPage} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

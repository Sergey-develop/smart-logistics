import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root-route";
import { auctionsSearchSchema } from "@/features/auction-filters/model/search-schema";
import { buildAuctionListRequest } from "@/features/auction-filters/lib/build-list-request";
import { auctionListQueryOptions } from "@/entities/auction/model/queries";
import { AuctionsListPage } from "@/pages/auctions-list/AuctionsListPage.component";

export const auctionsListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auctions",
  validateSearch: auctionsSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) =>
    context.queryClient
      .ensureQueryData(auctionListQueryOptions(buildAuctionListRequest(deps.search)))
      .catch(() => undefined),
  component: AuctionsListPage,
});

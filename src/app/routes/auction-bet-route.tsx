import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root-route";
import { auctionDetailQueryOptions } from "@/entities/auction/model/queries";
import { AuctionBetPage } from "@/pages/auction-bet/AuctionBetPage.component";

export const auctionBetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auctions/$auctionUuid/bet",
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(auctionDetailQueryOptions(params.auctionUuid)).catch(() => undefined),
  component: AuctionBetPage,
});

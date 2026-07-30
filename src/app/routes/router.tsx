import { createRouter } from "@tanstack/react-router";
import { queryClient } from "@/shared/config/query-client";
import { rootRoute } from "./root-route";
import { indexRoute } from "./index-route";
import { auctionsListRoute } from "./auctions-list-route";
import { auctionDetailRoute } from "./auction-detail-route";
import { auctionBetRoute } from "./auction-bet-route";
import { notFoundRoute } from "./not-found-route";

const routeTree = rootRoute.addChildren([
  indexRoute,
  auctionsListRoute,
  auctionDetailRoute,
  auctionBetRoute,
  notFoundRoute,
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

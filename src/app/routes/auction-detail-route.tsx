import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { rootRoute } from "./root-route";
import { auctionDetailQueryOptions } from "@/entities/auction/model/queries";
import { AuctionDetailPage } from "@/pages/auction-detail/AuctionDetailPage.component";

const detailSearchSchema = z.object({
  tab: z.enum(["overview", "bets"]).catch("overview"),
});

export const auctionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auctions/$auctionUuid",
  validateSearch: detailSearchSchema,
  // Swallow loader errors (e.g. 404) so the page component's own useQuery
  // error state renders our StateBlock — otherwise the router's default
  // errorComponent takes over with an unstyled "Something went wrong!".
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(auctionDetailQueryOptions(params.auctionUuid)).catch(() => undefined),
  component: AuctionDetailPage,
});

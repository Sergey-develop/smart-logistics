import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root-route";
import { NotFoundPage } from "@/pages/not-found/NotFoundPage.component";

export const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFoundPage,
});

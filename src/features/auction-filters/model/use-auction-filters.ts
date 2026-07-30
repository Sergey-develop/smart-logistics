import { useNavigate, useSearch } from "@tanstack/react-router";
import type { AuctionsSearchParams } from "./search-schema";

export function useAuctionFilters() {
  const search = useSearch({ from: "/auctions" });
  const navigate = useNavigate({ from: "/auctions" });

  const applyFilters = (partial: Partial<AuctionsSearchParams>) => {
    navigate({
      search: (prev) => ({ ...prev, ...partial, page: 1 }),
      replace: true,
    });
  };

  const setPage = (page: number) => {
    navigate({ search: (prev) => ({ ...prev, page }), replace: true });
  };

  const resetFilters = () => {
    navigate({ search: { page: 1, perPage: search.perPage }, replace: true });
  };

  return { search, applyFilters, setPage, resetFilters };
}

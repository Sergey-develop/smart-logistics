export const betQueryKeys = {
  all: ["bets"] as const,
  lists: () => [...betQueryKeys.all, "list"] as const,
  list: (auctionUuid: string, all?: boolean) => [...betQueryKeys.lists(), auctionUuid, { all: Boolean(all) }] as const,
};

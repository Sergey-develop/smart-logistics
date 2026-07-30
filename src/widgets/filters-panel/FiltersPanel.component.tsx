import { AuctionFiltersForm } from "@/features/auction-filters/ui/AuctionFiltersForm.component";
import { useAuctionFilters } from "@/features/auction-filters/model/use-auction-filters";
import { useFiltersUiStore } from "@/features/auction-filters/model/filters-ui-store";
import { Button } from "@/shared/ui/Button.component";
import { Drawer } from "@/shared/ui/Drawer.component";

const countActiveFilters = (search: ReturnType<typeof useAuctionFilters>["search"]): number => {
  let count = 0;
  if (search.cargoNum) count++;
  if (search.aucType?.length) count++;
  if (search.statuses?.length) count++;
  if (search.status?.length) count++;
  if (search.loadCity) count++;
  if (search.unloadCity) count++;
  if (search.loadDateFrom || search.loadDateTo) count++;
  if (search.priceFrom !== undefined || search.priceTo !== undefined) count++;
  if (search.isAvailable) count++;
  if (search.isBidder) count++;
  return count;
};

export function FiltersPanel() {
  const { search, applyFilters, resetFilters } = useAuctionFilters();
  const isDrawerOpen = useFiltersUiStore((s) => s.isDrawerOpen);
  const openDrawer = useFiltersUiStore((s) => s.openDrawer);
  const closeDrawer = useFiltersUiStore((s) => s.closeDrawer);

  const activeCount = countActiveFilters(search);

  const handleApply = (values: Partial<typeof search>) => {
    applyFilters(values);
    closeDrawer();
  };

  return (
    // A single wrapping element is required here: this whole component sits inside
    // a CSS grid (see .auctions-page), and a bare Fragment would spill the toggle
    // button into the grid as its own cell instead of stacking inside the sidebar's.
    <div className="filters-panel-slot">
      <aside className="auctions-page__filters auctions-page__filters--desktop surface" style={{ padding: 16 }}>
        <AuctionFiltersForm initialValues={search} onApply={handleApply} onReset={resetFilters} />
      </aside>

      <Button variant="secondary" className="filters-toggle" onClick={openDrawer}>
        Фильтры {activeCount > 0 ? `(${activeCount})` : ""}
      </Button>

      <Drawer open={isDrawerOpen} title="Фильтры" onClose={closeDrawer}>
        <AuctionFiltersForm initialValues={search} onApply={handleApply} onReset={resetFilters} />
      </Drawer>
    </div>
  );
}

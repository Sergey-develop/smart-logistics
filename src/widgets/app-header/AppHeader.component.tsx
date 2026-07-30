import { Link } from "@tanstack/react-router";

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="container app-header__inner">
        <Link to="/auctions" className="app-header__logo">
          🚛 Грузовые аукционы
        </Link>
      </div>
    </header>
  );
}

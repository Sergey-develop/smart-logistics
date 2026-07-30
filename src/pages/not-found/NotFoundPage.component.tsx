import { Link } from "@tanstack/react-router";
import { StateBlock } from "@/shared/ui/StateBlock.component";
import { Button } from "@/shared/ui/Button.component";

export function NotFoundPage() {
  return (
    <div className="container">
      <StateBlock
        icon="🧭"
        title="Страница не найдена"
        description="Проверьте адрес или вернитесь к списку аукционов."
        action={
          <Link to="/auctions">
            <Button variant="secondary">К списку аукционов</Button>
          </Link>
        }
      />
    </div>
  );
}

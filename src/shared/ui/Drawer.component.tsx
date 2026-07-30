import type { ReactNode } from "react";
import { createPortal } from "react-dom";

interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({ open, title, onClose, children, footer }: DrawerProps) {
  if (!open) return null;

  return createPortal(
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer__header">
          <strong>{title}</strong>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer}
      </div>
    </>,
    document.body,
  );
}

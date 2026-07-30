import { useToastStore } from "../model/toast-store";

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="toaster">
      {toasts.map((item) => (
        <div key={item.id} className={`toast toast--${item.variant}`} role="alert">
          <span>{item.text}</span>
          <button type="button" className="toast__close" onClick={() => dismiss(item.id)} aria-label="Закрыть уведомление">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

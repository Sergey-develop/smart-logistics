import type { ReactNode } from "react";

interface StateBlockProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function StateBlock({ icon, title, description, action }: StateBlockProps) {
  return (
    <div className="state-block" role="status">
      {icon ? <div className="state-block__icon">{icon}</div> : null}
      <div className="state-block__title">{title}</div>
      {description ? <div>{description}</div> : null}
      {action}
    </div>
  );
}

import type { ReactNode } from 'react';

type EmptyStateProps = {
  /** One sentence that names the action which fills this area. */
  message: string;
  /** The single primary action of the region, when there is one. */
  action?: ReactNode;
};

/** C-EMP-01 */
export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-md rounded-md bg-surface p-xl text-ink-muted">
      <p>{message}</p>
      {action}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-[var(--space-2xl)] text-center">
      <div className="mb-[var(--space-md)] text-4xl text-[var(--color-text-tertiary)]">
        📝
      </div>
      <h3 className="text-lg font-medium text-[var(--color-text-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-[var(--color-text-secondary)]">
          {description}
        </p>
      )}
      {action && <div className="mt-[var(--space-lg)]">{action}</div>}
    </div>
  );
}
type BadgeVariant = "admin" | "viewer" | "success" | "warning";

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  admin: "bg-[var(--color-accent-light)] text-[var(--color-accent)]",
  viewer: "bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)]",
  success: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  warning: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
};

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}
    >
      {label}
    </span>
  );
}
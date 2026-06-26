interface AvatarProps {
  role: "admin" | "viewer";
  displayName: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-12 w-12 text-base",
};

const roleGlyphs: Record<string, string> = {
  admin: "⚙",
  viewer: "👤",
};

export function Avatar({ role, displayName, size = "md" }: AvatarProps) {
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-medium ${sizeClasses[size]} ${
        role === "admin"
          ? "bg-[var(--color-accent-light)] text-[var(--color-accent)]"
          : "bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)]"
      }`}
      title={`${displayName} (${role})`}
      aria-label={`${displayName}, ${role}`}
    >
      <span className="sr-only">{roleGlyphs[role]}</span>
      {initial}
    </div>
  );
}
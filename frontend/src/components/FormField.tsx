import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  id: string;
  type?: "text" | "password" | "email" | "textarea" | "select";
  options?: { value: string; label: string }[];
  className?: string;
}

type InputProps = InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function FormField({
  label,
  error,
  required,
  id,
  type = "text",
  options,
  className = "",
  ...props
}: FormFieldProps & (InputProps | TextareaProps | SelectProps)) {
  const baseClasses =
    "w-full rounded-[var(--radius-md)] border bg-[var(--color-surface-primary)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition-colors";

  const borderClass = error
    ? "border-[var(--color-danger)]"
    : "border-[var(--color-border)]";

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-[var(--color-text-primary)]">
        {label}
        {required && <span className="ml-1 text-[var(--color-danger)]">*</span>}
      </label>

      {type === "textarea" ? (
        <textarea
          id={id}
          className={`${baseClasses} ${borderClass} min-h-[120px] resize-y`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          required={required}
          {...(props as TextareaProps)}
        />
      ) : type === "select" ? (
        <select
          id={id}
          className={`${baseClasses} ${borderClass}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          required={required}
          {...(props as SelectProps)}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          className={`${baseClasses} ${borderClass}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          required={required}
          {...(props as InputProps)}
        />
      )}

      {error && (
        <p id={`${id}-error`} className="text-xs text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
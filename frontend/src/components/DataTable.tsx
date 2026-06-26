import type { ReactNode } from "react";

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyField: keyof T;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  rows,
  keyField,
  emptyMessage = "No data available.",
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <p className="py-[var(--space-xl)] text-center text-sm text-[var(--color-text-tertiary)]">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 font-medium text-[var(--color-text-secondary)]"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={String((row as Record<string, unknown>)[keyField as string])}
              className="border-b border-[var(--color-border-light)] hover:bg-[var(--color-surface-secondary)]"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className="px-4 py-3 text-[var(--color-text-primary)]"
                >
                  {col.render
                    ? col.render(row)
                    : String((row as Record<string, unknown>)[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
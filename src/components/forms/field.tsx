import type { ReactNode } from "react";

export function Field({
  id,
  label,
  required,
  error,
  children,
  className = "",
  requiredLabel,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
  requiredLabel?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="ml-1 text-volt-600" aria-hidden title={requiredLabel}>
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

import { ChevronDown } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink placeholder:text-slate-400 shadow-card transition focus:outline-none focus:ring-4";

function controlClasses(error?: string) {
  return cn(
    control,
    error
      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
      : "border-line focus:border-primary-500 focus:ring-primary-100",
  );
}

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: (id: string, describedBy: string | undefined) => ReactNode;
  action?: ReactNode;
}

function FieldShell({ label, error, hint, optional, children, action }: FieldShellProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
          {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
        </label>
        {action}
      </div>
      {children(id, error || hint ? msgId : undefined)}
      {error ? (
        <p id={msgId} className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p id={msgId} className="mt-1.5 text-sm text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type Shared = { label: string; error?: string; hint?: string; optional?: boolean; action?: ReactNode };

export function TextField({ label, error, hint, optional, action, className, ...props }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} action={action}>
      {(id, describedBy) => (
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(controlClasses(error), "h-11", className)}
          {...props}
        />
      )}
    </FieldShell>
  );
}

export function TextArea({ label, error, hint, optional, className, ...props }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional}>
      {(id, describedBy) => (
        <textarea
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(controlClasses(error), "min-h-28 resize-y py-2.5 leading-relaxed", className)}
          {...props}
        />
      )}
    </FieldShell>
  );
}

export function SelectField({ label, error, hint, optional, className, children, ...props }: Shared & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional}>
      {(id, describedBy) => (
        <div className="relative">
          <select
            id={id}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className={cn(controlClasses(error), "h-11 appearance-none pr-10", className)}
            {...props}
          >
            {children}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </div>
      )}
    </FieldShell>
  );
}

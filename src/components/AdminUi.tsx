"use client";

import { useEffect, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Search, X } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type ButtonSize = "sm" | "md";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "border border-transparent bg-[var(--admin-accent)] text-white hover:bg-[var(--admin-accent-dark)]",
  secondary: "border border-[var(--admin-line-strong)] bg-white text-[var(--admin-ink)] hover:bg-slate-50",
  ghost: "border border-transparent bg-transparent text-[var(--admin-muted)] hover:bg-slate-100 hover:text-[var(--admin-ink)]",
  danger: "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50",
  subtle: "border border-transparent bg-[var(--admin-accent-soft)] text-[var(--admin-accent-dark)] hover:bg-[#e2f2e9]",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-2.5 text-xs",
  md: "h-9 px-3.5 text-sm",
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button
      type={type}
      className={"inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-accent)] disabled:cursor-not-allowed disabled:opacity-50 " + BUTTON_SIZES[size] + " " + BUTTON_VARIANTS[variant] + " " + className}
      {...props}
    />
  );
}

export function IconButton({
  label,
  tone = "default",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "danger" }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={"grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-accent)] disabled:opacity-50 " + (tone === "danger" ? "text-rose-600 hover:bg-rose-50" : "text-[var(--admin-muted)] hover:bg-slate-100 hover:text-[var(--admin-ink)]") + " " + className}
      {...props}
    >
      {children}
    </button>
  );
}

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "accent" | "info";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-600",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
  accent: "bg-[var(--admin-accent-soft)] text-[var(--admin-accent-dark)]",
  info: "bg-sky-50 text-sky-700",
};

export function Badge({ tone = "neutral", className = "", children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span className={"inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 " + BADGE_TONES[tone] + " " + className}>
      {children}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-[-0.01em] text-[var(--admin-ink)]">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--admin-muted)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const FIELD_BASE = "w-full rounded-lg border border-[var(--admin-line-strong)] bg-white text-sm text-[var(--admin-ink)] outline-none transition placeholder:text-slate-400 focus:border-[var(--admin-accent)] focus:ring-2 focus:ring-[#dcf3e6] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

export function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={"block min-w-0 " + className}>
      <span className="mb-1.5 block text-xs font-medium text-[var(--admin-muted)]">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs leading-5 text-[var(--admin-muted)]">{hint}</span> : null}
    </label>
  );
}

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={FIELD_BASE + " h-9 px-3 " + className} {...props} />;
}

export function TextArea({ className = "", rows = 3, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={rows} className={FIELD_BASE + " resize-y px-3 py-2 leading-5 " + className} {...props} />;
}

export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={FIELD_BASE + " h-9 px-2.5 " + className} {...props}>{children}</select>;
}

export function CheckboxField({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={"flex items-start gap-2.5 " + (disabled ? "opacity-60" : "cursor-pointer")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[var(--admin-accent)]"
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[var(--admin-ink)]">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs leading-5 text-[var(--admin-muted)]">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={"relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-accent)] disabled:cursor-not-allowed disabled:opacity-50 " + (checked ? "bg-[var(--admin-accent)]" : "bg-slate-200")}
    >
      <span className={"inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform " + (checked ? "translate-x-[19px]" : "translate-x-[3px]")} />
    </button>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div className={"relative " + className}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={FIELD_BASE + " h-9 pl-9 pr-8"}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "md" | "lg";
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={"absolute inset-y-0 right-0 flex w-full flex-col border-l border-[var(--admin-line)] bg-white shadow-2xl " + (size === "lg" ? "sm:max-w-[680px]" : "sm:max-w-[560px]")}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--admin-line)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-[var(--admin-ink)]">{title}</h2>
            {description ? <p className="mt-0.5 text-xs leading-5 text-[var(--admin-muted)]">{description}</p> : null}
          </div>
          <IconButton label="Close panel" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-2 border-t border-[var(--admin-line)] bg-slate-50/70 px-5 py-3 sm:px-6">{footer}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: typeof Search; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <Icon className="h-6 w-6 text-slate-400" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-[var(--admin-ink)]">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm leading-6 text-[var(--admin-muted)]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function TableShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white " + className}>{children}</div>;
}

export function TableToolbar({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"flex flex-col gap-3 border-b border-[var(--admin-line)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between " + className}>{children}</div>;
}

export const TH_CLASS = "whitespace-nowrap px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-[var(--admin-muted)]";
export const TD_CLASS = "px-4 py-3 align-middle text-sm text-[var(--admin-ink)]";

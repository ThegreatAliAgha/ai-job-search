import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { Verdict } from "@/lib/job-search/types";

const buttonStyles = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        primary: "bg-accent text-accent-fg hover:opacity-90",
        quiet: "border border-line bg-card text-ink hover:bg-chip",
        ghost: "text-ink hover:bg-chip",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export function Button({
  tone,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>) {
  return <button type={type} className={cn(buttonStyles({ tone }), className)} {...props} />;
}

export const fieldClass =
  "min-h-11 w-full rounded-md border border-line bg-card px-3 py-2 text-base text-ink outline-none placeholder:text-muted focus-visible:border-accent";

export function TextArea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-32 resize-y leading-normal", className)} {...props} />;
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {hint ? <span className="mb-2 block text-sm text-muted">{hint}</span> : null}
      {children}
    </label>
  );
}

export function Panel({
  title,
  kicker,
  action,
  children,
  className,
}: {
  title?: string;
  kicker?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-line bg-card p-4 md:p-5", className)}>
      {title || action ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {kicker ? <p className="text-sm text-muted">{kicker}</p> : null}
            {title ? <h2 className="font-serif text-xl font-medium tracking-tight">{title}</h2> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Alert({ tone = "warn", children }: { tone?: "warn" | "bad" | "good"; children: ReactNode }) {
  const border = tone === "bad" ? "border-l-bad" : tone === "good" ? "border-l-good" : "border-l-warn";
  return (
    <p className={cn("rounded-md border border-line border-l-2 bg-card px-3 py-2 text-sm leading-normal", border)} role="status">
      {children}
    </p>
  );
}

const verdictCopy: Record<Verdict, { label: string; className: string }> = {
  strong: { label: "Strong", className: "text-good" },
  stretch: { label: "Stretch", className: "text-warn" },
  weak: { label: "Weak", className: "text-warn" },
  reject: { label: "Reject", className: "text-bad" },
};

export function VerdictMark({ verdict }: { verdict: Verdict }) {
  const item = verdictCopy[verdict];
  return <span className={cn("text-sm font-medium", item.className)}>{item.label}</span>;
}

export function Score({ value }: { value: number }) {
  const radius = 18;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <div className="relative size-12 shrink-0">
      <svg viewBox="0 0 44 44" className="size-12" aria-hidden="true">
        <circle cx="22" cy="22" r={radius} fill="none" className="stroke-line" strokeWidth="3" />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          className="stroke-accent"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-medium tabular-nums">
        {value}
      </span>
    </div>
  );
}

export function statusLabel(status: string): string {
  switch (status) {
    case "ready":
      return "Ready to send";
    case "sent":
      return "Sent";
    case "interviewing":
      return "Interviewing";
    case "offer":
      return "Offer";
    case "rejected":
      return "Rejected";
    case "withdrawn":
      return "Withdrawn";
    case "no-response":
      return "No response";
    case "scored":
      return "Scored";
    default:
      return "Scraped";
  }
}

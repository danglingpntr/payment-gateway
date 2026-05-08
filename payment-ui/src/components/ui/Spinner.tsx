import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }): JSX.Element {
  return (
    <span
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600",
        className,
      )}
      aria-label="Loading"
    />
  );
}

"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  animate = true,
  onClick,
}: {
  className?: string;
  children: React.ReactNode;
  animate?: boolean;
  onClick?: () => void;
}) {
  const classes = cn(
    "rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.10)]",
    className
  );

  if (!animate) {
    return (
      <div className={classes} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={classes}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionCard({
  title,
  icon: Icon,
  description,
  action,
  children,
  className,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
              <Icon className="h-4.5 w-4.5" />
            </span>
          )}
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
            {description && (
              <p className="text-xs text-[var(--muted)]">{description}</p>
            )}
          </div>
        </div>
        {action}
      </div>
      {/* Container query root: children size themselves against the card width,
          not the viewport — the form lives in a narrow split-view column. */}
      <div className="@container p-5">{children}</div>
    </Card>
  );
}

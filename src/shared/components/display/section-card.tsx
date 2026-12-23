import { type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

type SectionCardProps = {
  title: string;
  icon?: LucideIcon;
  hint?: string;
  /** Warning tints the icon amber (known flaws); default is the app's green. */
  tone?: 'default' | 'warning';
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A white card with an icon, a title and an optional hint, used for every titled block of content. */
export const SectionCard = ({ title, icon: Icon, hint, tone = 'default', action, className, children }: SectionCardProps) => (
  <section className={cn('rounded-2xl border border-border/80 bg-card p-5 shadow-card sm:p-6', className)}>
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {Icon && (
          <span
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-xl',
              tone === 'warning' ? 'bg-warning-soft text-warning-foreground' : 'bg-accent text-accent-foreground',
            )}
          >
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
        )}
        <div className="flex flex-col gap-0.5 pt-1">
          <h2 className="text-base font-bold">{title}</h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

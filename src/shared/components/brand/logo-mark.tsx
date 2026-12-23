import { cn } from '@/shared/lib/utils';

type LogoMarkProps = {
  className?: string;
};

/** The app mark: a chat bubble carrying a price tag, on an emerald tile. Decorative; pair it with the app name. */
export const LogoMark = ({ className }: LogoMarkProps) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
    <rect width="32" height="32" rx="9" className="fill-primary" />
    <path d="M9.5 8h13a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5H14l-4.5 3.5V22a3.5 3.5 0 0 1-3.5-3.5v-7A3.5 3.5 0 0 1 9.5 8Z" className="fill-white" />
    <path d="M12 12.5h6.2l2.8 2.5-2.8 2.5H12Z" className="fill-brand" />
    <circle cx="14" cy="15" r="0.9" className="fill-white" />
  </svg>
);

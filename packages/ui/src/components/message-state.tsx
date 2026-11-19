import { cn } from 'cn';
import { Inbox, LoaderCircle, ShieldAlert, TriangleAlert } from 'lucide-react';
import * as React from 'react';

const messageVariants = {
  empty: Inbox,
  error: TriangleAlert,
  denied: ShieldAlert,
  loading: LoaderCircle,
} as const;

export type MessageStateVariant = keyof typeof messageVariants;

export interface MessageStateProps {
  variant?: MessageStateVariant;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}

export function MessageState({
  variant = 'empty',
  title,
  body,
  action,
  className,
}: MessageStateProps) {
  const Icon = messageVariants[variant];

  return (
    <div
      data-slot="message-state"
      data-variant={variant}
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center',
        className,
      )}
    >
      <Icon
        aria-hidden
        className={cn('size-6 text-muted-foreground', variant === 'loading' && 'animate-spin')}
      />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {body ? <p className="text-sm text-muted-foreground">{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

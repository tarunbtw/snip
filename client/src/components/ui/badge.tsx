import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-zinc-400',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-zinc-100 text-zinc-950 shadow-sm',
        secondary: 'border-zinc-800/60 bg-zinc-900/70 text-zinc-300',
        destructive: 'border-red-900/40 bg-red-950/40 text-red-400',
        outline: 'border-zinc-800/60 text-zinc-400',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

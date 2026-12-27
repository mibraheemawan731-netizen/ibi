import * as React from 'react'

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'outline' | 'soft' }

export function Badge({ className = '', variant = 'default', ...props }: BadgeProps) {
  return <span className={`ui-badge ui-badge-${variant} ${className}`.trim()} {...props} />
}

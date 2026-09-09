import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './ControlOverrideNote.css';

type ControlOverrideNoteProps = {
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'p'>, 'children'>;

export function ControlOverrideNote({
  children,
  className,
  ...noteProps
}: ControlOverrideNoteProps) {
  const classes = ['control-override-note', className]
    .filter(Boolean)
    .join(' ');

  return (
    <p className={classes} {...noteProps}>
      {children}
    </p>
  );
}

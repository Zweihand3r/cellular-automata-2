import type { ReactNode } from 'react';
import './ControlOverrideNote.css';

type ControlOverrideNoteProps = {
  children: ReactNode;
  className?: string;
};

export function ControlOverrideNote({
  children,
  className,
}: ControlOverrideNoteProps) {
  const classes = ['control-override-note', className]
    .filter(Boolean)
    .join(' ');

  return <p className={classes}>{children}</p>;
}

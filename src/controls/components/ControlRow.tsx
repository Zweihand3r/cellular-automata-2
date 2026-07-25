import type { ReactNode } from 'react';
import './ControlRow.css';

export type ControlRowProps = {
  as?: 'div' | 'label';
  children: ReactNode;
  className?: string;
};

export function ControlRow({
  as: Element = 'div',
  children,
  className,
}: ControlRowProps) {
  const classes = ['control-row', className].filter(Boolean).join(' ');

  return <Element className={classes}>{children}</Element>;
}

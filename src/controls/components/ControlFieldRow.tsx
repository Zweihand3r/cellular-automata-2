import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './ControlFieldRow.css';

export type ControlFieldRowProps = {
  children: ReactNode;
  label: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

export function ControlFieldRow({
  children,
  className,
  label,
  ...rowProps
}: ControlFieldRowProps) {
  const classes = ['control-field-row', className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...rowProps}>
      <span className="control-field-label">{label}</span>
      {children}
    </div>
  );
}

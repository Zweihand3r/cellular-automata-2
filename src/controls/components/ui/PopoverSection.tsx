import type { ReactNode } from 'react';
import './PopoverSection.css';

export type PopoverSectionProps = {
  children: ReactNode;
  label: string;
};

export function PopoverSection({
  children,
  label,
}: PopoverSectionProps) {
  return (
    <section className="popover-section">
      <h3>{label}</h3>
      {children}
    </section>
  );
}

export type PopoverControlClusterProps = {
  ariaLabel: string;
  children: ReactNode;
};

export function PopoverControlCluster({
  ariaLabel,
  children,
}: PopoverControlClusterProps) {
  return (
    <div
      aria-label={ariaLabel}
      className="popover-control-cluster"
      role="group"
    >
      {children}
    </div>
  );
}

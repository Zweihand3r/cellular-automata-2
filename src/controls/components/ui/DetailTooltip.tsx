import type { ReactNode } from 'react';
import './DetailTooltip.css';

export type DetailTooltipItem = {
  label: string;
  value: ReactNode;
};

export function DetailTooltip({
  details,
  heading,
}: {
  details: readonly DetailTooltipItem[];
  heading: ReactNode;
}) {
  return (
    <span className="detail-tooltip">
      <span className="detail-tooltip-heading">{heading}</span>
      <span className="detail-tooltip-grid">
        {details.map((detail) => (
          <span key={detail.label} className="detail-tooltip-row">
            <span>{detail.label}</span>
            <span>{detail.value}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

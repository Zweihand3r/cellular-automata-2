import type { ReactNode } from 'react';
import { useControlTooltip } from '../../../hooks/useControlTooltip';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import './RegionLabel.css';

export type RegionLabelProps = {
  children: ReactNode;
  color: string;
  letter: 'A' | 'B';
};

// A row label led by a chip in the region's outline colour, so the labels
// double as the region legend. Controls name the region for assistive
// technology themselves, so the chip's tooltip is for pointer users only.
export function RegionLabel({ children, color, letter }: RegionLabelProps) {
  const {
    anchorRef,
    hideTooltip,
    isTooltipVisible,
    setAnchorRef,
    showTooltip,
  } = useControlTooltip<HTMLSpanElement>();

  return (
    <span className="region-label">
      <span
        ref={setAnchorRef}
        aria-hidden="true"
        className="region-label-chip"
        style={{ backgroundColor: color }}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        {letter}
      </span>
      <FloatingTooltip
        anchorRef={anchorRef}
        label={`Region ${letter}`}
        visible={isTooltipVisible}
      />
      {children}
    </span>
  );
}

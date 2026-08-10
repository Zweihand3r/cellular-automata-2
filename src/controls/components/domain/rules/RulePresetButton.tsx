import { useRef, useState } from 'react';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import './RulePresetButton.css';

const TOOLTIP_DELAY_MS = 350;
const OVERFLOW_TOLERANCE_PX = 1;
const APP_DESCRIPTION_PREFIX = 'App description · ';

export type RulePresetButtonProps = {
  isActive: boolean;
  name: string;
  notation: string;
  onSelect: () => void;
  subtitle?: string;
};

export function RulePresetButton({
  isActive,
  name,
  notation,
  onSelect,
  subtitle,
}: RulePresetButtonProps) {
  const detailRef = useRef<HTMLSpanElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltipIfNeeded = () => {
    const detailElement = detailRef.current;
    const isClipped = Boolean(
      detailElement
      && detailElement.scrollWidth
        > detailElement.clientWidth + OVERFLOW_TOLERANCE_PX
    );

    setIsTooltipVisible(subtitle !== undefined || isClipped);
  };

  const detail = subtitle ?? notation;
  const visibleDetail = subtitle?.startsWith(APP_DESCRIPTION_PREFIX)
    ? subtitle.slice(APP_DESCRIPTION_PREFIX.length)
    : detail;

  return (
    <>
      <button
        type="button"
        aria-label={`${name}, ${detail}`}
        className={`rule-preset-item ${isActive ? 'is-active' : ''}`}
        onBlur={hideTooltip}
        onClick={() => {
          hideTooltip();
          onSelect();
        }}
        onFocus={showTooltipIfNeeded}
        onPointerEnter={showTooltipIfNeeded}
        onPointerLeave={hideTooltip}
      >
        <span className="rule-preset-item-title">{name}</span>
        <span ref={detailRef} className="rule-preset-item-notation">
          {visibleDetail}
        </span>
      </button>
      <FloatingTooltip
        anchorRef={detailRef}
        delay={TOOLTIP_DELAY_MS}
        label={detail}
        visible={isTooltipVisible}
      />
    </>
  );
}

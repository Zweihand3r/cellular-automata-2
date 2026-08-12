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
  cautionMessage?: string;
  prefixLabel?: string;
  prefixTitle?: string;
  subtitle?: string;
};

export function RulePresetButton({
  cautionMessage,
  isActive,
  name,
  notation,
  onSelect,
  prefixLabel,
  prefixTitle,
  subtitle,
}: RulePresetButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const detailRef = useRef<HTMLSpanElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hasCaution = Boolean(cautionMessage);

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltipIfNeeded = () => {
    const detailElement = detailRef.current;
    const isClipped = Boolean(
      detailElement
      && detailElement.scrollWidth
        > detailElement.clientWidth + OVERFLOW_TOLERANCE_PX
    );

    setIsTooltipVisible(
      hasCaution || subtitle !== undefined || isClipped,
    );
  };

  const detail = subtitle ?? notation;
  const visibleDetail = subtitle?.startsWith(APP_DESCRIPTION_PREFIX)
    ? subtitle.slice(APP_DESCRIPTION_PREFIX.length)
    : detail;
  const className = [
    'rule-preset-item',
    hasCaution ? 'has-caution' : '',
    isActive ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const tooltipLabel = hasCaution
    ? <span className="rule-preset-tooltip-detail">{visibleDetail}</span>
    : detail;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={hasCaution
          ? `${prefixLabel ? `${prefixLabel}, ` : ''}${name}, ${detail}. ${cautionMessage}`
          : `${prefixLabel ? `${prefixLabel}, ` : ''}${name}, ${detail}`}
        className={className}
        onBlur={hideTooltip}
        onClick={() => {
          hideTooltip();
          onSelect();
        }}
        onFocus={showTooltipIfNeeded}
        onPointerEnter={showTooltipIfNeeded}
        onPointerLeave={hideTooltip}
      >
        <span className="rule-preset-item-title-row">
          {prefixLabel && (
            <span
              className="rule-preset-item-prefix"
              title={prefixTitle}
            >
              {prefixLabel}
              {' ·'}
            </span>
          )}
          <span className="rule-preset-item-title">{name}</span>
        </span>
        <span ref={detailRef} className="rule-preset-item-notation">
          {visibleDetail}
        </span>
      </button>
      <FloatingTooltip
        anchorRef={hasCaution ? buttonRef : detailRef}
        delay={hasCaution ? 0 : TOOLTIP_DELAY_MS}
        label={tooltipLabel}
        visible={isTooltipVisible}
        warning={cautionMessage}
      />
    </>
  );
}

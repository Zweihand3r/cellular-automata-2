import { useRef, useState } from 'react';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import './RulePresetButton.css';

const TOOLTIP_DELAY_MS = 350;
const OVERFLOW_TOLERANCE_PX = 1;

export type RulePresetButtonProps = {
  isActive: boolean;
  name: string;
  notation: string;
  onSelect: () => void;
};

export function RulePresetButton({
  isActive,
  name,
  notation,
  onSelect,
}: RulePresetButtonProps) {
  const notationRef = useRef<HTMLSpanElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltipIfClipped = () => {
    const notationElement = notationRef.current;
    const isClipped = Boolean(
      notationElement
      && notationElement.scrollWidth
        > notationElement.clientWidth + OVERFLOW_TOLERANCE_PX
    );

    setIsTooltipVisible(isClipped);
  };

  return (
    <>
      <button
        type="button"
        aria-label={`${name}, ${notation}`}
        className={`rule-preset-item ${isActive ? 'is-active' : ''}`}
        onBlur={hideTooltip}
        onClick={() => {
          hideTooltip();
          onSelect();
        }}
        onFocus={showTooltipIfClipped}
        onPointerEnter={showTooltipIfClipped}
        onPointerLeave={hideTooltip}
      >
        <span className="rule-preset-item-title">{name}</span>
        <span ref={notationRef} className="rule-preset-item-notation">
          {notation}
        </span>
      </button>
      <FloatingTooltip
        anchorRef={notationRef}
        delay={TOOLTIP_DELAY_MS}
        label={notation}
        visible={isTooltipVisible}
      />
    </>
  );
}

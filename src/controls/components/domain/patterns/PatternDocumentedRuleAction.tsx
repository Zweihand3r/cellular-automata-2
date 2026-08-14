import { Ellipsis } from 'lucide-react';
import {
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { Button } from '../../ui/Button';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import { PopoverSurface } from '../../ui/PopoverSurface';
import './PatternDocumentedRuleAction.css';

const RULE_ACTION_DETAIL = 'Sets the instrument rule and neighborhood.';
const TOOLTIP_DELAY_MS = 350;

export function PatternDocumentedRuleOverflow({
  patternName,
}: {
  patternName: string;
}) {
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();
  const ariaLabel = `More options for ${patternName}`;

  return (
    <>
      <Button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        icon={<Ellipsis aria-hidden="true" size={15} strokeWidth={2.4} />}
        title={ariaLabel}
        onClick={(event) => (
          isOpen
            ? closePopover()
            : openPopover({ focusPopover: event.detail === 0 })
        )}
      />

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label={ariaLabel}
          className="pattern-rule-menu"
          role="menu"
          style={position as CSSProperties}
          tabIndex={-1}
        >
          <button
            type="button"
            className="pattern-rule-menu-item"
            role="menuitem"
            onClick={() => closePopover()}
          >
            <span>Apply documented rule</span>
            <span>{RULE_ACTION_DETAIL}</span>
          </button>
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}

export function PatternDocumentedRuleButton({
  patternName,
}: {
  patternName: string;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hideTooltip = () => setIsTooltipVisible(false);

  return (
    <>
      <Button
        ref={buttonRef}
        aria-label={[
          `Apply the documented rule for ${patternName}.`,
          RULE_ACTION_DETAIL,
        ].join(' ')}
        fullWidth
        onBlur={hideTooltip}
        onClick={hideTooltip}
        onFocus={() => setIsTooltipVisible(true)}
        onPointerEnter={() => setIsTooltipVisible(true)}
        onPointerLeave={hideTooltip}
      >
        Apply documented rule
      </Button>
      <FloatingTooltip
        anchorRef={buttonRef}
        delay={TOOLTIP_DELAY_MS}
        label={RULE_ACTION_DETAIL}
        visible={isTooltipVisible}
      />
    </>
  );
}

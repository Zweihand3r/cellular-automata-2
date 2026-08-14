import { Ellipsis } from 'lucide-react';
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { Button } from '../../ui/Button';
import {
  ControlPopover,
  type ControlPopoverGroup,
} from '../../ui/control-popover/ControlPopover';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import { PopoverSurface } from '../../ui/PopoverSurface';
import './PatternDocumentedRuleAction.css';

const RULE_ACTION_DETAIL = 'Sets the instrument rule and neighborhood.';
const TOOLTIP_DELAY_MS = 350;
const DOCUMENTED_RULE_GROUPS = [
  {
    id: 'documented-rule',
    items: [
      {
        description: RULE_ACTION_DETAIL,
        id: 'apply-documented-rule',
        label: 'Apply documented rule',
        type: 'button',
        onSelect: () => undefined,
      },
    ],
  },
] as const satisfies readonly ControlPopoverGroup[];

export function PatternDocumentedRuleOverflow({
  patternName,
}: {
  patternName: string;
}) {
  const popoverId = useId();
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
        aria-controls={isOpen ? popoverId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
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
          id={popoverId}
          aria-label={ariaLabel}
          className="pattern-rule-menu"
          role="dialog"
          style={position as CSSProperties}
          tabIndex={-1}
        >
          <ControlPopover
            groups={DOCUMENTED_RULE_GROUPS}
            onRequestClose={() => closePopover()}
          />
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

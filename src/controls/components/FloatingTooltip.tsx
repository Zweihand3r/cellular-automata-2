import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import './FloatingTooltip.css';

const TOOLTIP_GAP = 8;
const VIEWPORT_PADDING = 8;

export type TooltipInputHint = 'lmb' | 'rmb' | 'mmb' | 'wheel';

export type TooltipAction = {
  input: TooltipInputHint;
  label: string;
};

type FloatingTooltipProps = {
  anchorRef: RefObject<HTMLElement | null>;
  label: ReactNode;
  tooltipActions?: TooltipAction[];
  visible: boolean;
};

type TooltipPosition = {
  left: number;
  placement: 'bottom' | 'top';
  ready: boolean;
  top: number;
};

export function FloatingTooltip({
  anchorRef,
  label,
  tooltipActions,
  visible,
}: FloatingTooltipProps) {
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const hasTooltipActions = Boolean(tooltipActions?.length);
  const [position, setPosition] = useState<TooltipPosition>({
    left: 0,
    placement: 'bottom',
    ready: false,
    top: 0,
  });

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const tooltip = tooltipRef.current;

    if (!anchor || !tooltip) {
      return;
    }

    const anchorRect = anchor.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const fitsBelow =
      anchorRect.bottom + TOOLTIP_GAP + tooltipRect.height <=
      window.innerHeight - VIEWPORT_PADDING;
    const fitsAbove =
      anchorRect.top - TOOLTIP_GAP - tooltipRect.height >= VIEWPORT_PADDING;
    const placement = fitsBelow || !fitsAbove ? 'bottom' : 'top';
    const top =
      placement === 'bottom'
        ? anchorRect.bottom + TOOLTIP_GAP
        : anchorRect.top - TOOLTIP_GAP - tooltipRect.height;
    const centeredLeft =
      anchorRect.left + anchorRect.width / 2 - tooltipRect.width / 2;
    const maxLeft = window.innerWidth - VIEWPORT_PADDING - tooltipRect.width;
    const left = Math.min(
      Math.max(centeredLeft, VIEWPORT_PADDING),
      Math.max(VIEWPORT_PADDING, maxLeft),
    );

    setPosition({
      left,
      placement,
      ready: true,
      top,
    });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!visible) {
      return;
    }

    updatePosition();
    const frame = window.requestAnimationFrame(updatePosition);

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [label, tooltipActions, updatePosition, visible]);

  if (!visible || (!label && !hasTooltipActions) || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <span
      ref={tooltipRef}
      className={`floating-tooltip ${position.ready ? 'is-ready' : ''}`}
      data-placement={position.placement}
      role="tooltip"
      style={{
        left: position.left,
        top: position.top,
      }}
    >
      {hasTooltipActions ? (
        <span className="floating-tooltip-actions">
          {tooltipActions?.map((action) => (
            <span key={`${action.input}-${action.label}`} className="floating-tooltip-action">
              <TooltipInputGlyph input={action.input} />
              <span>{action.label}</span>
            </span>
          ))}
        </span>
      ) : (
        label
      )}
    </span>,
    document.body,
  );
}

const inputLabels: Record<TooltipInputHint, string> = {
  lmb: 'Left mouse button',
  mmb: 'Middle mouse button',
  rmb: 'Right mouse button',
  wheel: 'Mouse wheel',
};

function TooltipInputGlyph({ input }: { input: TooltipInputHint }) {
  return (
    <span
      className={`floating-tooltip-input is-${input}`}
      aria-label={inputLabels[input]}
      role="img"
    />
  );
}

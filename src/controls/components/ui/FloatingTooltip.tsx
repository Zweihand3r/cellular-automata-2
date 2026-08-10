import {
  useCallback,
  useEffect,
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

export type TooltipInput = 'lmb' | 'rmb' | 'mmb' | 'wheel';

export type TooltipInputHint = {
  input: TooltipInput;
  label: string;
};

type FloatingTooltipProps = {
  anchorRef: RefObject<HTMLElement | null>;
  delay?: number;
  icon?: ReactNode;
  inputHints?: readonly TooltipInputHint[];
  label?: ReactNode;
  tone?: 'default' | 'error';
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
  delay = 0,
  icon,
  inputHints,
  label,
  tone = 'default',
  visible,
}: FloatingTooltipProps) {
  const hasInputHints = Boolean(inputHints?.length);

  if (!visible || (!label && !hasInputHints) || typeof document === 'undefined') {
    return null;
  }

  return (
    <VisibleFloatingTooltip
      anchorRef={anchorRef}
      delay={delay}
      icon={icon}
      inputHints={inputHints}
      label={label}
      tone={tone}
    />
  );
}

type VisibleFloatingTooltipProps = Omit<FloatingTooltipProps, 'visible'>;

function VisibleFloatingTooltip({
  anchorRef,
  delay = 0,
  icon,
  inputHints,
  label,
  tone = 'default',
}: VisibleFloatingTooltipProps) {
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const hasInputHints = Boolean(inputHints?.length);
  const [isOpen, setIsOpen] = useState(delay <= 0);
  const [position, setPosition] = useState<TooltipPosition>({
    left: 0,
    placement: 'bottom',
    ready: false,
    top: 0,
  });

  useEffect(() => {
    if (delay <= 0) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setIsOpen(true);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [delay]);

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
    if (!isOpen) {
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
  }, [icon, inputHints, isOpen, label, updatePosition]);

  if (!isOpen) {
    return null;
  }

  const body = hasInputHints ? (
    <span className="floating-tooltip-input-hints">
      {inputHints?.map((hint) => (
        <span
          key={`${hint.input}-${hint.label}`}
          className="floating-tooltip-input-hint"
        >
          <TooltipInputGlyph input={hint.input} />
          <span>{hint.label}</span>
        </span>
      ))}
    </span>
  ) : label;

  return createPortal(
    <span
      ref={tooltipRef}
      className={[
        'floating-tooltip',
        `is-${tone}`,
        position.ready ? 'is-ready' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-placement={position.placement}
      role="tooltip"
      style={{
        left: position.left,
        top: position.top,
      }}
    >
      {icon ? (
        <span className="floating-tooltip-content">
          <span className="floating-tooltip-icon">{icon}</span>
          <span className="floating-tooltip-body">{body}</span>
        </span>
      ) : body}
    </span>,
    document.body,
  );
}

const inputLabels: Record<TooltipInput, string> = {
  lmb: 'Left mouse button',
  mmb: 'Middle mouse button',
  rmb: 'Right mouse button',
  wheel: 'Mouse wheel',
};

function TooltipInputGlyph({ input }: { input: TooltipInput }) {
  return (
    <span
      className={`floating-tooltip-input is-${input}`}
      aria-label={inputLabels[input]}
      role="img"
    />
  );
}

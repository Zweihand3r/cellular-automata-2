import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { clamp } from '../../utilities/numberUtils';

const DEFAULT_POPOVER_GAP = 6;
const DEFAULT_VIEWPORT_PADDING = 8;

export type AnchoredPopoverDismissReason =
  | 'escape'
  | 'focus-out'
  | 'outside-pointer';

type UseAnchoredPopoverOptions = {
  gap?: number;
  viewportPadding?: number;
  onDismiss?: (reason: AnchoredPopoverDismissReason) => void;
};

type OpenPopoverOptions = {
  focusPopover?: boolean;
};

export type AnchoredPopoverCloseOptions = {
  restoreFocus?: boolean;
};

export function useAnchoredPopover<
  TTrigger extends HTMLElement = HTMLButtonElement,
  TPopover extends HTMLElement = HTMLDivElement,
>({
  gap = DEFAULT_POPOVER_GAP,
  onDismiss,
  viewportPadding = DEFAULT_VIEWPORT_PADDING,
}: UseAnchoredPopoverOptions = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const triggerRef = useRef<TTrigger | null>(null);
  const popoverRef = useRef<TPopover | null>(null);
  const isOpenRef = useRef(false);
  const shouldFocusPopoverRef = useRef(false);

  const closePopover = useCallback(({
    restoreFocus = true,
  }: AnchoredPopoverCloseOptions = {}) => {
    if (!isOpenRef.current) {
      return;
    }

    isOpenRef.current = false;
    shouldFocusPopoverRef.current = false;
    setIsOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openPopover = useCallback(({
    focusPopover = false,
  }: OpenPopoverOptions = {}) => {
    isOpenRef.current = true;
    shouldFocusPopoverRef.current = focusPopover;
    setIsOpen(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const popover = popoverRef.current;

    if (!trigger || !popover) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const maxLeft = window.innerWidth - popoverRect.width - viewportPadding;
    const maxTop = window.innerHeight - popoverRect.height - viewportPadding;
    const left = clamp(
      triggerRect.right - popoverRect.width,
      viewportPadding,
      Math.max(viewportPadding, maxLeft),
    );
    const belowTop = triggerRect.bottom + gap;
    const top = belowTop <= maxTop
      ? belowTop
      : clamp(
          triggerRect.top - popoverRect.height - gap,
          viewportPadding,
          Math.max(viewportPadding, maxTop),
        );

    setPosition({ left, top });
  }, [gap, viewportPadding]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    updatePosition();

    if (shouldFocusPopoverRef.current) {
      popoverRef.current?.focus();
      shouldFocusPopoverRef.current = false;
    }

    const resizeObserver = new ResizeObserver(updatePosition);

    if (triggerRef.current) {
      resizeObserver.observe(triggerRef.current);
    }

    if (popoverRef.current) {
      resizeObserver.observe(popoverRef.current);
    }

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const dismissPopover = (
      reason: AnchoredPopoverDismissReason,
      restoreFocus: boolean,
    ) => {
      if (!isOpenRef.current) {
        return;
      }

      onDismiss?.(reason);
      closePopover({ restoreFocus });
    };

    const isWithinPopover = (target: Node) => (
      triggerRef.current?.contains(target) ||
      popoverRef.current?.contains(target)
    );

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node) || isWithinPopover(target)) {
        return;
      }

      dismissPopover('outside-pointer', false);
    };

    const handleFocusIn = (event: globalThis.FocusEvent) => {
      const target = event.target;

      if (!(target instanceof Node) || isWithinPopover(target)) {
        return;
      }

      dismissPopover('focus-out', false);
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      dismissPopover('escape', true);
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [closePopover, isOpen, onDismiss]);

  return {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  };
}

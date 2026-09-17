import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';

const HOVER_CLOSE_DELAY_MS = 180;

export function useToolbarContextDismissal({
  autoFocus = false,
  initialFocusSelector,
  onRequestClose,
}: {
  autoFocus?: boolean;
  initialFocusSelector?: string;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverDismissEnabledRef = useRef(!autoFocus);
  const pointerInteractionRef = useRef<{
    pointerId: number;
    pointerType: string;
  } | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);
  const scheduleHoverClose = useCallback(() => {
    if (!hoverDismissEnabledRef.current || pointerInteractionRef.current !== null) {
      return;
    }

    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onRequestClose(false);
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer, onRequestClose]);

  useLayoutEffect(() => {
    if (autoFocus && initialFocusSelector) {
      rootRef.current?.querySelector<HTMLElement>(initialFocusSelector)?.focus();
    }
  }, [autoFocus, initialFocusSelector]);

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
      ) {
        onRequestClose(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      onRequestClose(true);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
      ) {
        onRequestClose(false);
      }
    };
    const handlePointerEnd = (event: PointerEvent) => {
      const pointerInteraction = pointerInteractionRef.current;

      if (
        pointerInteraction === null
        || pointerInteraction.pointerId !== event.pointerId
      ) {
        return;
      }

      pointerInteractionRef.current = null;
      if (
        pointerInteraction.pointerType === 'mouse'
        && !rootRef.current?.matches(':hover')
      ) {
        scheduleHoverClose();
      }
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('pointercancel', handlePointerEnd, true);
    document.addEventListener('pointerup', handlePointerEnd, true);

    return () => {
      clearCloseTimer();
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('pointercancel', handlePointerEnd, true);
      document.removeEventListener('pointerup', handlePointerEnd, true);
    };
  }, [clearCloseTimer, onRequestClose, scheduleHoverClose]);

  const handlePointerDownCapture = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType === 'mouse') {
      hoverDismissEnabledRef.current = true;
    }

    pointerInteractionRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
    };
    clearCloseTimer();
  };
  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      hoverDismissEnabledRef.current = true;
    }

    clearCloseTimer();
  };
  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      scheduleHoverClose();
    }
  };

  return {
    rootRef,
    onPointerDownCapture: handlePointerDownCapture,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
  };
}

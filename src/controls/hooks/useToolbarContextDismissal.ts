import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';

const HOVER_CLOSE_DELAY_MS = 180;
const LAYOUT_SETTLE_DELAY_MS = 280;
const RETURN_GUARD_TIMEOUT_MS = 2500;

export type ToolbarContextHoverGuard = {
  key: number;
  mode: 'transition' | 'return';
};

export function useToolbarContextDismissal({
  active = true,
  autoFocus = false,
  hoverGuard,
  initialFocusSelector,
  onRequestClose,
}: {
  active?: boolean;
  autoFocus?: boolean;
  hoverGuard?: ToolbarContextHoverGuard;
  initialFocusSelector?: string;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const closeTimerRef = useRef<number | null>(null);
  const guardSettleTimerRef = useRef<number | null>(null);
  const guardFallbackTimerRef = useRef<number | null>(null);
  const hoverDismissEnabledRef = useRef(active && !autoFocus);
  const guardSettledRef = useRef(true);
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
  const clearGuardTimers = useCallback(() => {
    if (guardSettleTimerRef.current !== null) {
      window.clearTimeout(guardSettleTimerRef.current);
      guardSettleTimerRef.current = null;
    }

    if (guardFallbackTimerRef.current !== null) {
      window.clearTimeout(guardFallbackTimerRef.current);
      guardFallbackTimerRef.current = null;
    }
  }, []);
  const clearReturnGuard = useCallback(() => {
    if (guardFallbackTimerRef.current !== null) {
      window.clearTimeout(guardFallbackTimerRef.current);
      guardFallbackTimerRef.current = null;
    }
  }, []);
  const scheduleHoverClose = useCallback(() => {
    if (
      !activeRef.current
      || !hoverDismissEnabledRef.current
      || pointerInteractionRef.current !== null
    ) {
      return;
    }

    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;

      if (activeRef.current) {
        onRequestClose(false);
      }
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer, onRequestClose]);

  useLayoutEffect(() => {
    activeRef.current = active;
  }, [active]);

  useLayoutEffect(() => {
    if (active && autoFocus && initialFocusSelector) {
      rootRef.current?.querySelector<HTMLElement>(initialFocusSelector)?.focus();
    }
  }, [active, autoFocus, initialFocusSelector]);

  useLayoutEffect(() => {
    clearCloseTimer();
    clearGuardTimers();
    pointerInteractionRef.current = null;

    if (!active) {
      guardSettledRef.current = true;
      hoverDismissEnabledRef.current = false;
      return undefined;
    }

    if (!hoverGuard) {
      guardSettledRef.current = true;
      hoverDismissEnabledRef.current = !autoFocus;
      return undefined;
    }

    guardSettledRef.current = false;
    hoverDismissEnabledRef.current = false;
    guardSettleTimerRef.current = window.setTimeout(() => {
      guardSettleTimerRef.current = null;
      guardSettledRef.current = true;
      const rootElement = rootRef.current;
      const hasFocusWithin = document.activeElement instanceof Node
        && Boolean(rootElement?.contains(document.activeElement));

      if (rootElement?.matches(':hover')) {
        hoverDismissEnabledRef.current = true;
        clearReturnGuard();
      } else if (autoFocus || hasFocusWithin) {
        hoverDismissEnabledRef.current = false;
        clearReturnGuard();
      } else if (hoverGuard.mode === 'transition') {
        hoverDismissEnabledRef.current = true;
        scheduleHoverClose();
      }
    }, LAYOUT_SETTLE_DELAY_MS);

    if (hoverGuard.mode === 'return') {
      guardFallbackTimerRef.current = window.setTimeout(() => {
        guardFallbackTimerRef.current = null;

        if (!activeRef.current) {
          return;
        }

        const rootElement = rootRef.current;
        const hasFocusWithin = document.activeElement instanceof Node
          && Boolean(rootElement?.contains(document.activeElement));

        if (rootElement?.matches(':hover')) {
          hoverDismissEnabledRef.current = true;
          return;
        }

        if (autoFocus || hasFocusWithin) {
          hoverDismissEnabledRef.current = false;
          return;
        }

        onRequestClose(false);
      }, RETURN_GUARD_TIMEOUT_MS);
    }

    return clearGuardTimers;
  }, [
    active,
    autoFocus,
    clearCloseTimer,
    clearGuardTimers,
    clearReturnGuard,
    hoverGuard,
    onRequestClose,
    scheduleHoverClose,
  ]);

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const handleFocusIn = (event: FocusEvent) => {
      if (
        !guardSettledRef.current
        || !(event.target instanceof Node)
        || rootRef.current?.contains(event.target)
      ) {
        return;
      }

      onRequestClose(false);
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
  }, [active, clearCloseTimer, onRequestClose, scheduleHoverClose]);

  const handlePointerDownCapture = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (!active) {
      return;
    }

    if (event.pointerType === 'mouse' && guardSettledRef.current) {
      hoverDismissEnabledRef.current = true;
      clearReturnGuard();
    }

    pointerInteractionRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
    };
    clearCloseTimer();
  };
  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!active) {
      return;
    }

    if (event.pointerType === 'mouse' && guardSettledRef.current) {
      hoverDismissEnabledRef.current = true;
      clearReturnGuard();
    }

    clearCloseTimer();
  };
  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (active && event.pointerType === 'mouse') {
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

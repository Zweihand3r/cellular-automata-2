import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

const HOVER_CLOSE_DELAY_MS = 180;

export function useExpandingToolbarControl({
  initialFocusSelector = 'button:not(:disabled)',
  onExpandedChange,
}: {
  initialFocusSelector?: string;
  onExpandedChange: (expanded: boolean) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const controlId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedWithKeyboardRef = useRef(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);
  const close = useCallback(() => {
    clearCloseTimer();
    openedWithKeyboardRef.current = false;
    setIsExpanded(false);
  }, [clearCloseTimer]);
  const open = useCallback((event: MouseEvent<HTMLElement>) => {
    clearCloseTimer();
    openedWithKeyboardRef.current = event.detail === 0;
    setIsExpanded(true);

    if (openedWithKeyboardRef.current) {
      requestAnimationFrame(() => {
        const root = rootRef.current;
        const focusTarget = root?.querySelector<HTMLElement>(
          initialFocusSelector,
        ) ?? root?.querySelector<HTMLElement>('button:not(:disabled)');

        focusTarget?.focus();
      });
    }
  }, [clearCloseTimer, initialFocusSelector]);
  const scheduleHoverClose = useCallback((
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType !== 'mouse' || openedWithKeyboardRef.current) {
      return;
    }

    clearCloseTimer();
    closeTimerRef.current = setTimeout(close, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer, close]);

  useEffect(() => {
    onExpandedChange(isExpanded);
  }, [isExpanded, onExpandedChange]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const handleFocusIn = (event: FocusEvent) => {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      close();
      requestAnimationFrame(() => triggerRef.current?.focus());
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [close, isExpanded]);

  return {
    clearCloseTimer,
    close,
    controlId,
    isExpanded,
    open,
    rootRef,
    scheduleHoverClose,
    triggerRef,
  };
}

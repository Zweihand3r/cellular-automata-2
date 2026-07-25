import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useUiStore, type ControlPanelScreen } from '../../state/useUiStore';

export function useClosedPanelScrollMemory(screen?: ControlPanelScreen) {
  const scrollElementRef = useRef<HTMLDivElement | null>(null);
  const wasControlPanelOpenRef = useRef(useUiStore.getState().isControlPanelOpen);
  const isControlPanelOpen = useUiStore((state) => state.isControlPanelOpen);
  const consumePendingPanelScrollRestore = useUiStore(
    (state) => state.consumePendingPanelScrollRestore,
  );
  const setPendingPanelScrollRestore = useUiStore(
    (state) => state.setPendingPanelScrollRestore,
  );

  const setScrollElement = useCallback((element: HTMLDivElement | null) => {
    scrollElementRef.current = element;
  }, []);

  useLayoutEffect(() => {
    if (!screen) {
      return;
    }

    const element = scrollElementRef.current;

    if (!element) {
      return;
    }

    const scrollTop = consumePendingPanelScrollRestore(screen);

    if (scrollTop === undefined) {
      return;
    }

    element.scrollTop = scrollTop;

    const frame = requestAnimationFrame(() => {
      element.scrollTop = scrollTop;
    });

    return () => cancelAnimationFrame(frame);
  }, [consumePendingPanelScrollRestore, screen]);

  useEffect(() => {
    if (!screen) {
      return;
    }

    const wasControlPanelOpen = wasControlPanelOpenRef.current;
    wasControlPanelOpenRef.current = isControlPanelOpen;

    if (!wasControlPanelOpen || isControlPanelOpen) {
      return;
    }

    const element = scrollElementRef.current;

    if (element) {
      setPendingPanelScrollRestore(screen, element.scrollTop);
    }
  }, [isControlPanelOpen, screen, setPendingPanelScrollRestore]);

  return setScrollElement;
}

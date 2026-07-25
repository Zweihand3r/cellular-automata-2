import { useCallback, type RefCallback } from 'react';
import type { ControlPanelScreen } from '../../state/useUiStore';
import { useClosedPanelScrollMemory } from './useClosedPanelScrollMemory';
import { useOverlayScrollbar } from './useOverlayScrollbar';

type UsePanelScreenScrollOptions = {
  onElementChange?: RefCallback<HTMLDivElement>;
  screen?: ControlPanelScreen;
};

export function usePanelScreenScroll({
  onElementChange,
  screen,
}: UsePanelScreenScrollOptions = {}) {
  const rememberClosedPanelScroll = useClosedPanelScrollMemory(screen);
  const handleElementChange = useCallback((element: HTMLDivElement | null) => {
    rememberClosedPanelScroll(element);
    onElementChange?.(element);
  }, [onElementChange, rememberClosedPanelScroll]);
  const {
    scrollbar,
    scrollElement,
    setScrollElement,
  } = useOverlayScrollbar<HTMLDivElement>(handleElementChange);

  return {
    contentRef: setScrollElement,
    scrollbar,
    scrollElement,
  };
}

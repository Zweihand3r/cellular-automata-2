import { useCallback, useState, type ReactNode, type RefCallback } from 'react';
import { OverlayScrollbar } from '../components/layout/OverlayScrollbar';

type UseOverlayScrollbarResult<T extends HTMLElement> = {
  scrollbar: ReactNode;
  setScrollElement: RefCallback<T>;
  scrollElement: T | null;
};

export function useOverlayScrollbar<T extends HTMLElement>(
  onElementChange?: RefCallback<T>,
): UseOverlayScrollbarResult<T> {
  const [scrollElement, setScrollElementState] = useState<T | null>(null);
  const setScrollElement = useCallback((element: T | null) => {
    setScrollElementState(element);
    onElementChange?.(element);
  }, [onElementChange]);

  return {
    scrollElement,
    setScrollElement,
    scrollbar: <OverlayScrollbar scrollElement={scrollElement} />,
  };
}

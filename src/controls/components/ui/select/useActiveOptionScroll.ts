import {
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from 'react';

export function useActiveOptionScroll({
  activeIndex,
  isOpen,
  optionRefs,
  scrollRef,
}: {
  activeIndex: number;
  isOpen: boolean;
  optionRefs: RefObject<Array<HTMLButtonElement | null>>;
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const didPositionInitialOptionRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      didPositionInitialOptionRef.current = false;
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const scrollElement = scrollRef.current;
    const optionElement = optionRefs.current[activeIndex];

    if (!scrollElement || !optionElement) {
      return;
    }

    scrollToOption(
      scrollElement,
      optionElement,
      didPositionInitialOptionRef.current ? 'nearest' : 'center',
    );
    didPositionInitialOptionRef.current = true;
  }, [activeIndex, isOpen, optionRefs, scrollRef]);
}

function scrollToOption(
  scrollElement: HTMLElement,
  optionElement: HTMLElement,
  alignment: 'center' | 'nearest',
) {
  const scrollRect = scrollElement.getBoundingClientRect();
  const optionRect = optionElement.getBoundingClientRect();
  const optionTop = optionRect.top
    - scrollRect.top
    - scrollElement.clientTop
    + scrollElement.scrollTop;
  const optionBottom = optionTop + optionRect.height;

  if (alignment === 'center') {
    scrollElement.scrollTop = optionTop
      - (scrollElement.clientHeight - optionRect.height) / 2;
    return;
  }

  if (optionTop < scrollElement.scrollTop) {
    scrollElement.scrollTop = optionTop;
  } else if (
    optionBottom > scrollElement.scrollTop + scrollElement.clientHeight
  ) {
    scrollElement.scrollTop = optionBottom - scrollElement.clientHeight;
  }
}

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import './OverlayScrollbar.css';

const MIN_THUMB_HEIGHT = 26;

type OverlayScrollbarMetrics = {
  isScrollable: boolean;
  railHeight: number;
  railTop: number;
  thumbHeight: number;
  thumbTop: number;
};

const emptyMetrics: OverlayScrollbarMetrics = {
  isScrollable: false,
  railHeight: 0,
  railTop: 0,
  thumbHeight: 0,
  thumbTop: 0,
};

type OverlayScrollbarProps = {
  scrollElement: HTMLElement | null;
};

export function OverlayScrollbar({ scrollElement }: OverlayScrollbarProps) {
  const [metrics, setMetrics] = useState<OverlayScrollbarMetrics>(emptyMetrics);
  const [isDragging, setIsDragging] = useState(false);
  const scrollElementRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef({
    pointerStartY: 0,
    scrollStartTop: 0,
  });

  useEffect(() => {
    scrollElementRef.current = scrollElement;
  }, [scrollElement]);

  const updateMetrics = useCallback(() => {
    if (!scrollElement) {
      setMetrics(emptyMetrics);
      return;
    }

    const maxScrollTop = scrollElement.scrollHeight - scrollElement.clientHeight;

    if (maxScrollTop <= 1) {
      setMetrics(emptyMetrics);
      return;
    }

    const railHeight = scrollElement.clientHeight;
    const rawThumbHeight = (scrollElement.clientHeight / scrollElement.scrollHeight) * railHeight;
    const thumbHeight = Math.min(railHeight, Math.max(MIN_THUMB_HEIGHT, rawThumbHeight));
    const maxThumbTop = Math.max(0, railHeight - thumbHeight);
    const thumbTop = maxScrollTop > 0
      ? (scrollElement.scrollTop / maxScrollTop) * maxThumbTop
      : 0;

    setMetrics({
      isScrollable: true,
      railHeight,
      railTop: scrollElement.offsetTop,
      thumbHeight,
      thumbTop,
    });
  }, [scrollElement]);

  useLayoutEffect(() => {
    if (!scrollElement) {
      return undefined;
    }

    scrollElement.classList.add('has-overlay-scrollbar-native');

    const frame = requestAnimationFrame(updateMetrics);

    return () => {
      cancelAnimationFrame(frame);
      scrollElement.classList.remove('has-overlay-scrollbar-native');
    };
  }, [scrollElement, updateMetrics]);

  useEffect(() => {
    if (!scrollElement) {
      return undefined;
    }

    let frame: number | undefined;
    const scheduleUpdate = () => {
      if (frame !== undefined) {
        return;
      }

      frame = requestAnimationFrame(() => {
        frame = undefined;
        updateMetrics();
      });
    };
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const mutationObserver = new MutationObserver(scheduleUpdate);

    scrollElement.addEventListener('scroll', scheduleUpdate, { passive: true });
    resizeObserver.observe(scrollElement);
    mutationObserver.observe(scrollElement, {
      childList: true,
      subtree: true,
    });
    scheduleUpdate();

    return () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }

      scrollElement.removeEventListener('scroll', scheduleUpdate);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [scrollElement, updateMetrics]);

  const scrollByThumbDelta = (deltaY: number) => {
    const element = scrollElementRef.current;

    if (!element) {
      return;
    }

    const maxScrollTop = element.scrollHeight - element.clientHeight;
    const maxThumbTop = metrics.railHeight - metrics.thumbHeight;

    if (maxScrollTop <= 0 || maxThumbTop <= 0) {
      return;
    }

    element.scrollTop =
      dragRef.current.scrollStartTop + (deltaY / maxThumbTop) * maxScrollTop;
  };

  const handleThumbPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const element = scrollElementRef.current;

    if (!element || event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerStartY: event.clientY,
      scrollStartTop: element.scrollTop,
    };
    setIsDragging(true);
  };

  const handleThumbPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      return;
    }

    scrollByThumbDelta(event.clientY - dragRef.current.pointerStartY);
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  const handleRailPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const element = scrollElementRef.current;

    if (!element || event.button !== 0 || event.target !== event.currentTarget) {
      return;
    }

    const railBounds = event.currentTarget.getBoundingClientRect();
    const pointerY = event.clientY - railBounds.top;
    const pageDirection = pointerY < metrics.thumbTop ? -1 : 1;

    element.scrollBy({
      behavior: 'smooth',
      top: pageDirection * element.clientHeight * 0.82,
    });
  };

  if (!metrics.isScrollable) {
    return null;
  }

  const railStyle = {
    height: metrics.railHeight,
    top: metrics.railTop,
  } as CSSProperties;
  const thumbStyle = {
    height: metrics.thumbHeight,
    transform: `translate(-50%, ${metrics.thumbTop}px)`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={`overlay-scrollbar ${isDragging ? 'is-dragging' : ''}`}
      style={railStyle}
      onPointerDown={handleRailPointerDown}
    >
      <div
        className="overlay-scrollbar-thumb"
        style={thumbStyle}
        onLostPointerCapture={stopDragging}
        onPointerCancel={stopDragging}
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        onPointerUp={stopDragging}
      />
    </div>
  );
}

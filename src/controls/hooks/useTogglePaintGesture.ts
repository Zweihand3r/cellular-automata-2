import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';

type TogglePaintItem = number | string;

type TogglePaintGesture<Item extends TogglePaintItem> = {
  items: Set<Item>;
  pointerId: number;
  selected: boolean;
  visited: Set<Item>;
};

type TogglePaintGestureOptions<Item extends TogglePaintItem> = {
  activeItems: readonly Item[];
  items: readonly Item[];
  minimumActiveItems?: number;
  onChangeItems: (items: Item[]) => void;
};

export function useTogglePaintGesture<Item extends TogglePaintItem>({
  activeItems,
  items,
  minimumActiveItems = 0,
  onChangeItems,
}: TogglePaintGestureOptions<Item>) {
  const gestureRef = useRef<TogglePaintGesture<Item> | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const finishGesture = (event: PointerEvent) => {
      if (gestureRef.current?.pointerId === event.pointerId) {
        gestureRef.current = null;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    window.addEventListener('pointercancel', finishGesture);
    window.addEventListener('pointerup', finishGesture);

    return () => {
      window.removeEventListener('pointercancel', finishGesture);
      window.removeEventListener('pointerup', finishGesture);
    };
  }, []);

  const applyGestureItem = (item: Item) => {
    const gesture = gestureRef.current;

    if (!gesture || gesture.visited.has(item)) {
      return;
    }

    gesture.visited.add(item);
    const isSelected = gesture.items.has(item);

    if (isSelected === gesture.selected) {
      return;
    }

    if (gesture.selected) {
      gesture.items.add(item);
    } else {
      if (gesture.items.size <= minimumActiveItems) {
        return;
      }

      gesture.items.delete(item);
    }

    onChangeItems(items.filter((candidate) => gesture.items.has(candidate)));
  };

  const beginGesture = (
    event: ReactPointerEvent<HTMLButtonElement>,
    item: Item,
    isActive: boolean,
  ) => {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    gestureRef.current = {
      items: new Set(activeItems),
      pointerId: event.pointerId,
      selected: !isActive,
      visited: new Set(),
    };
    suppressClickRef.current = true;
    applyGestureItem(item);
  };

  const continueGesture = (
    event: ReactPointerEvent<HTMLButtonElement>,
    item: Item,
  ) => {
    if (gestureRef.current?.pointerId === event.pointerId) {
      applyGestureItem(item);
    }
  };

  const toggleItem = (item: Item) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    const nextItems = new Set(activeItems);

    if (nextItems.has(item)) {
      if (nextItems.size <= minimumActiveItems) {
        return;
      }

      nextItems.delete(item);
    } else {
      nextItems.add(item);
    }

    onChangeItems(items.filter((candidate) => nextItems.has(candidate)));
  };

  return {
    beginGesture,
    continueGesture,
    toggleItem,
  };
}

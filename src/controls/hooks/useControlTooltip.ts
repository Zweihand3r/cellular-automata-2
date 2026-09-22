import { useCallback, useRef, useState, type ForwardedRef } from 'react';

type ControlTooltipOptions = {
  disabled?: boolean;
  enabled?: boolean;
};

export function useControlTooltip<TElement extends HTMLElement>(
  { disabled = false, enabled = true }: ControlTooltipOptions = {},
  forwardedRef?: ForwardedRef<TElement>,
) {
  const anchorRef = useRef<TElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const canShow = enabled && !disabled;

  if (!canShow && isVisible) {
    setIsVisible(false);
  }

  const setAnchorRef = useCallback((anchor: TElement | null) => {
    anchorRef.current = anchor;
    assignRef(forwardedRef, anchor);
  }, [forwardedRef]);

  const showTooltip = () => {
    if (canShow && !anchorRef.current?.matches(':disabled')) {
      setIsVisible(true);
    }
  };
  const hideTooltip = () => setIsVisible(false);

  return {
    anchorRef,
    hideTooltip,
    isTooltipVisible: canShow && isVisible,
    setAnchorRef,
    showTooltip,
  };
}

function assignRef<TElement>(
  ref: ForwardedRef<TElement> | undefined,
  element: TElement | null,
) {
  if (typeof ref === 'function') {
    ref(element);
  } else if (ref) {
    ref.current = element;
  }
}

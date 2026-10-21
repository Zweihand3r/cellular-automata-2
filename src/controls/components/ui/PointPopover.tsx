import { useCallback, useLayoutEffect, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPopover, type PopoverAnchorPoint } from '../../hooks/useAnchoredPopover';
import type { PopoverTriggerContentRenderProps } from './PopoverTrigger';
import { PopoverSurface } from './PopoverSurface';

export function PointPopover({
  children,
  className,
  focusReturnRef,
  label,
  onClose,
  point,
}: {
  children: (props: PopoverTriggerContentRenderProps) => ReactNode;
  className?: string;
  focusReturnRef: RefObject<HTMLElement | null>;
  label: string;
  onClose: () => void;
  point: PopoverAnchorPoint;
}) {
  const { closePopover, isOpen, openPopover, popoverRef, position } = useAnchoredPopover({
    anchorPoint: point,
    focusReturnRef,
    gap: 0,
    onDismiss: onClose,
  });

  useLayoutEffect(() => { openPopover({ focusPopover: true }); }, [openPopover]);

  const handleClose = useCallback<PopoverTriggerContentRenderProps['closePopover']>((options) => {
    closePopover(options);
    onClose();
  }, [closePopover, onClose]);

  return isOpen ? createPortal(
    <PopoverSurface ref={popoverRef} className={className} aria-label={label}
      role="dialog" style={position} tabIndex={-1}>
      {children({ closePopover: handleClose })}
    </PopoverSurface>,
    document.body,
  ) : null;
}

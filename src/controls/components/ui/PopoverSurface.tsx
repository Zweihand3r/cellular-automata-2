import {
  forwardRef,
  type ComponentPropsWithoutRef,
} from 'react';
import './PopoverSurface.css';

export type PopoverSurfaceProps = ComponentPropsWithoutRef<'div'>;

export const PopoverSurface = forwardRef<HTMLDivElement, PopoverSurfaceProps>(
  function PopoverSurface({ className, ...props }, ref) {
    const classes = ['popover-surface', className].filter(Boolean).join(' ');

    return <div ref={ref} className={classes} {...props} />;
  },
);

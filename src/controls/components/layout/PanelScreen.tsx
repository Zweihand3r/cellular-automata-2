import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import './PanelScreen.css';

type PanelScreenProps = {
  children: ReactNode;
  className?: string;
};

export function PanelScreen({ children, className }: PanelScreenProps) {
  const classes = ['panel-screen', 'overlay-scrollbar-host', className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
}

type PanelScreenContentProps = ComponentPropsWithoutRef<'div'>;

export const PanelScreenContent = forwardRef<
  HTMLDivElement,
  PanelScreenContentProps
>(function PanelScreenContent({ className, ...props }, ref) {
  const classes = ['panel-screen-content', className].filter(Boolean).join(' ');

  return <div ref={ref} className={classes} {...props} />;
});

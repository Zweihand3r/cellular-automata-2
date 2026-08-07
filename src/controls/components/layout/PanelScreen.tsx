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

type PanelScreenContentProps = ComponentPropsWithoutRef<'div'> & {
  inset?: boolean;
};

type PanelScreenInsetProps = ComponentPropsWithoutRef<'div'>;

export const PanelScreenContent = forwardRef<
  HTMLDivElement,
  PanelScreenContentProps
>(function PanelScreenContent({ className, inset = false, ...props }, ref) {
  const classes = [
    'panel-screen-content',
    inset ? 'is-inset' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div ref={ref} className={classes} {...props} />;
});

export function PanelScreenInset({
  className,
  ...props
}: PanelScreenInsetProps) {
  const classes = ['panel-screen-inset', className].filter(Boolean).join(' ');

  return <div className={classes} {...props} />;
}

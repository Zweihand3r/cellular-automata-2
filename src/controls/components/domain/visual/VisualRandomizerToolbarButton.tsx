import {
  VisualRandomizerControl,
  type VisualRandomizerButtonBaseProps,
} from './VisualRandomizerButton';

export type VisualRandomizerToolbarButtonProps<TValue extends string> =
  VisualRandomizerButtonBaseProps<TValue> & {
    size?: number | string;
  };

export function VisualRandomizerToolbarButton<TValue extends string>(
  props: VisualRandomizerToolbarButtonProps<TValue>,
) {
  return <VisualRandomizerControl {...props} presentation="toolbar" />;
}

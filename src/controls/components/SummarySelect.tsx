import {
  Select,
  type SelectProps,
  type SelectValue,
} from './Select';
import './SummarySelect.css';

export function SummarySelect<
  TValue extends SelectValue = SelectValue,
>({
  className,
  ...props
}: SelectProps<TValue>) {
  const classes = ['summary-select', className].filter(Boolean).join(' ');

  return <Select {...props} className={classes} />;
}

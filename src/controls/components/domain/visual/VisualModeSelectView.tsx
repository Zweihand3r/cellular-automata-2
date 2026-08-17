import type { ReactNode } from 'react';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import {
  Select,
  type SelectOption,
} from '../../ui/select/Select';

export function VisualModeSelectView<TMode extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: ReactNode;
  onChange: (mode: TMode) => void;
  options: readonly SelectOption<TMode>[];
  value: TMode;
}) {
  return (
    <ControlFieldRow label={label}>
      <Select
        ariaLabel="Shading mode"
        options={options}
        value={value}
        onChange={onChange}
      />
    </ControlFieldRow>
  );
}

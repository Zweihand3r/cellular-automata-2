import { Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/select/Select';
import { VisualLayerColorLinkToggle } from '../../components/domain/visual/VisualLayerColorLinkToggle';
import { ControlSummaryDetail } from '../../components/layout/ControlSummary';
import './VisualRandomizerControls.css';

export type VisualRandomizerOption = {
  id: string;
  label: string;
};

export type VisualRandomizerControlsProps<TValue extends string> = {
  ariaLabel: string;
  buttonLabel: string;
  label?: string;
  layerName?: 'Age' | 'Refractory' | 'Trails';
  options: readonly VisualRandomizerOption[];
  summary?: ReactNode;
  useVisualColors?: boolean;
  value: TValue;
  onChange: (value: TValue) => void;
  onRandomize: () => void;
  onUseVisualColorsChange?: (useVisualColors: boolean) => void;
};

export function VisualRandomizerControls<TValue extends string>({
  ariaLabel,
  buttonLabel,
  label = 'Randomize',
  layerName,
  options,
  summary,
  useVisualColors,
  value,
  onChange,
  onRandomize,
  onUseVisualColorsChange,
}: VisualRandomizerControlsProps<TValue>) {
  const showColorLink = layerName !== undefined
    && useVisualColors !== undefined
    && onUseVisualColorsChange !== undefined;
  return (
    <div className="visual-randomizer-row">
      <span className="visual-randomizer-label">
        <span className="visual-randomizer-label-heading">
          <span>{label}</span>
          {showColorLink && (
            <VisualLayerColorLinkToggle
              linked={useVisualColors}
              layerName={layerName}
              onChange={onUseVisualColorsChange}
            />
          )}
        </span>
        {summary !== undefined && (
          <ControlSummaryDetail>{summary}</ControlSummaryDetail>
        )}
      </span>

      <div className="visual-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
          value={value}
          options={[
            { value: 'any' as TValue, label: 'Any' },
            ...options.map((style) => ({
              value: style.id as TValue,
              label: style.label,
            })),
          ]}
          onChange={onChange}
        />

        <Button
          aria-label={buttonLabel}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}

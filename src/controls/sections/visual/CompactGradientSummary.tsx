import type { ReactNode } from 'react';
import type { AgeGradientStop } from '../../../constants/visualPresets';
import { Button } from '../../components/Button';
import { ControlSummary } from '../../components/ControlSummary';
import { GradientPreview } from './GradientStopEditor';
import './CompactGradientSummary.css';

export type CompactGradientSummaryProps = {
  detail: ReactNode;
  stops: AgeGradientStop[];
  title: string;
  onCustomize?: () => void;
};

export function CompactGradientSummary({
  detail,
  onCustomize,
  stops,
  title,
}: CompactGradientSummaryProps) {
  return (
    <div className="compact-gradient-summary">
      <div className="compact-gradient-entry">
        <ControlSummary detail={detail} title={title}>
          <Button onClick={onCustomize}>
            Customize
          </Button>
        </ControlSummary>
        <GradientPreview showLabel={false} stops={stops} />
      </div>
    </div>
  );
}

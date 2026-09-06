import type { ReactNode } from 'react';
import type { AgeGradientStop } from '../../../constants/visualPresets';
import { GradientPreview } from '../../components/domain/visual/GradientPreview';
import { Button } from '../../components/ui/Button';
import { ControlSummary } from '../../components/layout/ControlSummary';
import './CompactGradientSummary.css';

export type CompactGradientSummaryProps = {
  actions?: ReactNode;
  detail: ReactNode;
  inactive?: boolean;
  stops: AgeGradientStop[];
  title: string;
  onCustomize?: () => void;
};

export function CompactGradientSummary({
  actions,
  detail,
  inactive = false,
  onCustomize,
  stops,
  title,
}: CompactGradientSummaryProps) {
  return (
    <div className={[
      'compact-gradient-summary',
      inactive ? 'is-inactive' : '',
    ].filter(Boolean).join(' ')}>
      <div className="compact-gradient-entry">
        <ControlSummary detail={detail} title={title}>
          {actions !== undefined ? (
            <span className="compact-gradient-actions">{actions}</span>
          ) : onCustomize ? (
            <Button onClick={onCustomize}>Customize</Button>
          ) : null}
        </ControlSummary>
        <GradientPreview stops={stops} />
      </div>
    </div>
  );
}

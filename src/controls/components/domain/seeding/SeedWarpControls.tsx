import { Dices, Settings2 } from 'lucide-react';
import type { SeedWarpControls as SeedWarpControlDefinitions } from '../../../../simulation/seeding/patterns/seedWarp';
import type {
  SeedParameterValue,
  SeedParameterValues,
} from '../../../../simulation/seeding/seedTypes';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Button } from '../../ui/Button';
import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import { PopoverButton } from '../../ui/PopoverButton';
import { Switch } from '../../ui/Switch';
import { SeedParameterControls } from './SeedParameterControls';
import { SeedValueControl } from './SeedValueControl';
import './SeedWarpControls.css';

export type SeedWarpControlsProps = {
  controls: SeedWarpControlDefinitions;
  enabled: boolean;
  parameters: SeedParameterValues;
  seedValue: string;
  // Compact: an Off/On row with a new-warp button and Amount and Size in a
  // popover, like Area. Full: a switch with every control visible.
  variant?: 'compact' | 'full';
  onEnabledChange: (enabled: boolean) => void;
  onNumberInteractionEnd?: () => void;
  onNumberInteractionStart?: () => void;
  onParameterChange: (id: string, value: SeedParameterValue) => void;
  onReroll: () => void;
  onSeedValueChange: (value: string) => void;
};

export function SeedWarpControls({
  controls,
  enabled,
  onEnabledChange,
  onNumberInteractionEnd,
  onNumberInteractionStart,
  onParameterChange,
  onReroll,
  onSeedValueChange,
  parameters,
  seedValue,
  variant = 'full',
}: SeedWarpControlsProps) {
  const sliders = (
    <SeedParameterControls
      controls={[controls.amount, controls.size]}
      parameters={parameters}
      onNumberInteractionEnd={onNumberInteractionEnd}
      onNumberInteractionStart={onNumberInteractionStart}
      onParameterChange={onParameterChange}
    />
  );

  if (variant === 'compact') {
    return (
      <ControlFieldRow className="compact-seed-warp-control" label="Warp">
        <div className="compact-seed-warp-actions">
          <ButtonGroup ariaLabel="Seed warp" sizing="content">
            <ButtonGroupToggle
              pressed={!enabled}
              onToggle={() => onEnabledChange(false)}
            >
              Off
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={enabled}
              onToggle={() => onEnabledChange(true)}
            >
              On
            </ButtonGroupToggle>
          </ButtonGroup>

          <Button
            aria-label="New warp"
            className="seed-warp-icon-button"
            icon={<Dices aria-hidden="true" size={14} strokeWidth={2.25} />}
            title="New warp"
            onClick={onReroll}
          />

          <PopoverButton
            label="Configure seed warp"
            className="seed-warp-icon-button"
            icon={<Settings2 aria-hidden="true" size={14} strokeWidth={2.25} />}
            popoverLabel="Seed warp configuration"
            popoverClassName="seed-warp-popover"
          >
            <div className="seed-warp-popover-heading">Warp</div>
            {sliders}
          </PopoverButton>
        </div>
      </ControlFieldRow>
    );
  }

  return (
    <div className="seed-warp-controls">
      <Switch
        checked={enabled}
        label="Warp"
        onChange={onEnabledChange}
      />
      {sliders}
      <SeedValueControl
        actionIcon={<Dices size={18} strokeWidth={2.25} />}
        actionLabel="New warp"
        value={seedValue}
        onChange={onSeedValueChange}
        onReroll={onReroll}
      />
    </div>
  );
}

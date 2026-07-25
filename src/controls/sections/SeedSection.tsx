import { Grid2x2Check, Sprout } from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  getSeedPattern,
  getVisibleSeedParameters,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import type {
  SeedNumberParameter,
  SeedParameterValues,
  SeedModeId,
  SeedPatternId,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/Button';
import { ButtonGroup, ButtonGroupButton } from '../components/ButtonGroup';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlLockLabel } from '../components/ControlLockLabel';
import { ControlRow } from '../components/ControlRow';
import { Switch } from '../components/Switch';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { Select } from '../components/Select';
import { Slider } from '../components/Slider';
import { ImageSeedControls } from './ImageSeedControls';
import './SeedSection.css';

export type SeedSectionProps = {
  onSeedDesignerOpen: () => void;
};

export function SeedSection({ onSeedDesignerOpen }: SeedSectionProps) {
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const setSeedInverted = useInstrumentStore((state) => state.setSeedInverted);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.seed);
  const randomizeSeedSection = useRandomizerStore((state) => state.randomizeSeedSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const showsReroll = !isImageMode && pattern.stochastic;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Grid2x2Check,
          label: 'Apply current seed',
          onClick: applyCurrentSeed,
        },
        {
          hidden: !showsReroll,
          icon: Sprout,
          label: 'Reroll seed',
          onClick: rerollSeed,
        },
      ]}
      className="seed-section"
      sectionId="seed"
      randomize={{
        label: 'Randomize seed',
        onClick: randomizeSeedSection,
      }}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Seed randomizer',
        onToggle: () => toggleRandomizerLock('seed'),
      }}
      titleContextAction={{
        label: 'Open seed designer',
        onClick: onSeedDesignerOpen,
      }}
      title="Seed"
    >
      <ControlFieldRow
        label={<ControlLockLabel label="Mode" target="seedMode" />}
      >
        <Select
          ariaLabel="Seed mode"
          value={seedModeId}
          options={[
            ...SEED_PATTERNS.map((seedPattern) => ({
              value: seedPattern.id,
              label: seedPattern.name,
            })),
            { value: 'image', label: 'Image' },
          ]}
          onChange={(nextModeId) => {
            selectSeedMode(nextModeId as SeedModeId);
            applyCurrentSeed();
          }}
        />
      </ControlFieldRow>

      {isImageMode ? (
        <ImageSeedControls liveApply />
      ) : (
        <>
          <SeedParameterControls
            gridMetrics={gridMetrics}
            parameters={seedParameters}
            patternId={seedPatternId}
            variant="compact"
          />

          <Switch
            checked={seedInverted}
            label="Invert seed"
            onChange={(inverted) => {
              setSeedInverted(inverted);
              applyCurrentSeed();
            }}
          />

          <ControlFieldRow
            label={(
              <ControlLockLabel
                label="Age Stamp"
                target="seedAgeStamp"
              />
            )}
          >
            <Select
              ariaLabel="Seed age stamp"
              value={seedAgeStampMode}
              options={SEED_AGE_STAMP_OPTIONS}
              onChange={(nextAgeStampMode) => {
                setSeedAgeStampMode(nextAgeStampMode as SeedAgeStampMode);
                applyCurrentSeed();
              }}
            />
          </ControlFieldRow>
        </>
      )}

      <div className={`seed-actions ${showsReroll ? 'has-reroll' : ''}`}>
        <ButtonGroup
          ariaLabel="Seed apply actions"
          fullWidth
        >
          <ButtonGroupButton
            icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
            onClick={applyCurrentSeed}
          >
            Apply
          </ButtonGroupButton>
          {showsReroll && (
            <ButtonGroupButton
              icon={<Sprout size={14} strokeWidth={2.4} />}
              onClick={rerollSeed}
            >
              Reroll
            </ButtonGroupButton>
          )}
        </ButtonGroup>
        <Button onClick={onSeedDesignerOpen}>
          Designer
        </Button>
      </div>
    </CollapsibleSection>
  );
}

export type SeedParameterControlsProps = {
  gridMetrics: GridMetrics;
  parameters: SeedParameterValues;
  patternId: SeedPatternId;
  variant?: 'compact' | 'full';
  liveApply?: boolean;
};

export function SeedParameterControls({
  gridMetrics,
  liveApply = true,
  parameters,
  patternId,
  variant = 'full',
}: SeedParameterControlsProps) {
  const setSeedParameter = useInstrumentStore((state) => state.setSeedParameter);
  const setSeedParameterPreview = useInstrumentStore((state) => state.setSeedParameterPreview);
  const beginSeedParameterPreview = useInstrumentStore((state) => state.beginSeedParameterPreview);
  const endSeedParameterPreview = useInstrumentStore((state) => state.endSeedParameterPreview);
  const pattern = getSeedPattern(patternId);
  const controls = getVisibleSeedParameters(
    patternId,
    parameters,
    pattern.getParameters(gridMetrics),
  );
  const updateSeedParameter = liveApply ? setSeedParameter : setSeedParameterPreview;

  return (
    <div className={`seed-parameter-controls is-${variant}`}>
      {controls.map((control) => {
        const value = parameters[control.id] ?? control.defaultValue;

        if (control.type === 'select') {
          const isVariantControl = control.id === pattern.variantParameterId;

          return (
            <ControlFieldRow
              key={control.id}
              label={isVariantControl
                ? (
                  <ControlLockLabel
                    label={control.label}
                    target="seedVariant"
                  />
                )
                : control.label}
            >
              <Select
                ariaLabel={control.label}
                value={String(value)}
                options={control.options.map((option) => ({
                  value: option.value,
                  label: option.label,
                }))}
                onChange={(nextValue) => updateSeedParameter(control.id, nextValue)}
              />
            </ControlFieldRow>
          );
        }

        return (
          <SeedParameterSliderControl
            key={control.id}
            beginSeedParameterPreview={beginSeedParameterPreview}
            control={control}
            endSeedParameterPreview={endSeedParameterPreview}
            liveApply={liveApply}
            updateSeedParameter={updateSeedParameter}
            value={Number(value)}
          />
        );
      })}
    </div>
  );
}

type SeedParameterSliderControlProps = {
  beginSeedParameterPreview: () => void;
  control: SeedNumberParameter;
  endSeedParameterPreview: () => void;
  liveApply: boolean;
  updateSeedParameter: (id: string, value: number) => void;
  value: number;
};

function SeedParameterSliderControl({
  beginSeedParameterPreview,
  control,
  endSeedParameterPreview,
  liveApply,
  updateSeedParameter,
  value,
}: SeedParameterSliderControlProps) {
  const step = control.step ?? 1;

  const updateValue = (nextValue: number) => {
    if (liveApply) {
      beginSeedParameterPreview();
    }

    updateSeedParameter(control.id, nextValue);
  };

  const finishPreview = () => {
    if (liveApply) {
      endSeedParameterPreview();
    }
  };

  return (
    <ControlRow className="seed-parameter-row">
      <span>{control.label}</span>
      <Slider
        aria-label={control.label}
        min={control.min}
        max={control.max}
        step={step}
        value={value}
        onBlur={finishPreview}
        onPointerCancel={finishPreview}
        onPointerDown={liveApply
          ? () => beginSeedParameterPreview()
          : undefined}
        onPointerUp={finishPreview}
        valueInput={{
          ariaLabel: `${control.label} value`,
          onBlur: finishPreview,
          onChange: updateValue,
          suffix: control.unit,
        }}
      />
    </ControlRow>
  );
}

import type { KeyboardEvent } from 'react';
import {
  getRefractoryStateCount,
  MAX_RULE_STATE_COUNT,
  MIN_RULE_STATE_COUNT,
} from '../../../../simulation/rules/ruleStateCount';
import { Slider } from '../../ui/Slider';
import { hasFlashingZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { RuleCountRow } from './RuleCountRow';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './ruleCautions';
import './RuleToolbarTransitionControls.css';

// The dense logical track keeps high values reachable while giving the
// commonly used low refractory counts much more pointer travel.
const SLIDER_POSITION_MAX = 4096;
const MAX_REFRACTORY_STATE_COUNT =
  MAX_RULE_STATE_COUNT - MIN_RULE_STATE_COUNT;
const REFRACTORY_LOG_SPAN = Math.log1p(MAX_REFRACTORY_STATE_COUNT);

export type RuleToolbarTransitionControlsProps = {
  ariaLabel?: string;
  birth: readonly number[];
  maxNeighborCount: number;
  stateCount: number;
  survival: readonly number[];
  onBirthChange: (counts: number[]) => void;
  onStateCountChange: (stateCount: number) => void;
  onSurvivalChange: (counts: number[]) => void;
};

export function RuleToolbarTransitionControls({
  ariaLabel = 'Rule transition',
  birth,
  maxNeighborCount,
  stateCount,
  survival,
  onBirthChange,
  onStateCountChange,
  onSurvivalChange,
}: RuleToolbarTransitionControlsProps) {
  return (
    <div
      aria-label={ariaLabel}
      className="rule-toolbar-transition-controls"
      role="group"
    >
      <RuleCountRow
        activeCounts={birth}
        caution={{
          ...ZERO_NEIGHBOR_BIRTH_CAUTION,
          active: hasFlashingZeroNeighborBirth(
            { birth, survival },
            maxNeighborCount,
          ),
        }}
        label="Birth"
        maxActiveCount={maxNeighborCount}
        neighborCounts={createVisibleCounts(maxNeighborCount, birth)}
        onChangeCounts={onBirthChange}
      />
      <RuleCountRow
        activeCounts={survival}
        label="Survival"
        maxActiveCount={maxNeighborCount}
        neighborCounts={createVisibleCounts(maxNeighborCount, survival)}
        onChangeCounts={onSurvivalChange}
      />
      <RuleRefractorySlider
        stateCount={stateCount}
        onChange={onStateCountChange}
      />
    </div>
  );
}

function RuleRefractorySlider({
  stateCount,
  onChange,
}: {
  stateCount: number;
  onChange: (stateCount: number) => void;
}) {
  const refractoryStateCount = getRefractoryStateCount(stateCount);
  const refractoryLabel = `${refractoryStateCount} refractory ${
    refractoryStateCount === 1 ? 'state' : 'states'
  }, C${stateCount}`;
  const sliderPosition = refractoryToSliderPosition(refractoryStateCount);
  const setRefractoryStateCount = (nextCount: number) => {
    const normalizedCount = Math.min(
      MAX_REFRACTORY_STATE_COUNT,
      Math.max(0, Math.round(nextCount)),
    );

    onChange(normalizedCount + MIN_RULE_STATE_COUNT);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    let nextCount: number | undefined;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextCount = refractoryStateCount - 1;
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextCount = refractoryStateCount + 1;
    } else if (event.key === 'PageDown') {
      nextCount = refractoryStateCount - 10;
    } else if (event.key === 'PageUp') {
      nextCount = refractoryStateCount + 10;
    } else if (event.key === 'Home') {
      nextCount = 0;
    } else if (event.key === 'End') {
      nextCount = MAX_REFRACTORY_STATE_COUNT;
    }

    if (nextCount === undefined) {
      return;
    }

    event.preventDefault();
    setRefractoryStateCount(nextCount);
  };

  return (
    <label className="rule-toolbar-refractory">
      <span>Refractory</span>
      <Slider
        aria-label="Refractory states"
        aria-valuetext={refractoryLabel}
        max={SLIDER_POSITION_MAX}
        min={0}
        step={1}
        value={sliderPosition}
        onChange={(event) => {
          setRefractoryStateCount(
            sliderPositionToRefractory(Number(event.currentTarget.value)),
          );
        }}
        onKeyDown={handleKeyDown}
      />
      <output title={refractoryLabel}>
        {refractoryStateCount} · C{stateCount}
      </output>
    </label>
  );
}

function createVisibleCounts(
  maxNeighborCount: number,
  selectedCounts: readonly number[],
) {
  const highestSelectedCount = Math.max(0, ...selectedCounts);

  return Array.from(
    { length: Math.max(maxNeighborCount, highestSelectedCount) + 1 },
    (_, count) => count,
  );
}

function refractoryToSliderPosition(refractoryStateCount: number) {
  return Math.round(
    Math.log1p(refractoryStateCount)
    / REFRACTORY_LOG_SPAN
    * SLIDER_POSITION_MAX,
  );
}

function sliderPositionToRefractory(position: number) {
  return Math.round(Math.expm1(
    position / SLIDER_POSITION_MAX * REFRACTORY_LOG_SPAN,
  ));
}

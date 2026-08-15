import { BookOpen } from 'lucide-react';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  getFixedPatternFootprint,
  getFixedPatternOffsetRanges,
} from '../../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { clampInteger } from '../../utilities/numberUtils';
import { ControlRow } from '../components/layout/ControlRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import './InstrumentFixedSeedControls.css';

type InstrumentFixedSeedControlsProps = {
  gridMetrics: GridMetrics;
  onPatternCatalogueOpen: () => void;
};

export function InstrumentFixedSeedControls({
  gridMetrics,
  onPatternCatalogueOpen,
}: InstrumentFixedSeedControlsProps) {
  const settings = useInstrumentStore((state) => state.fixedSeedPattern);
  const setFixedSeedPattern = useInstrumentStore(
    (state) => state.setFixedSeedPattern,
  );
  const beginPreview = useInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endPreview = useInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );
  const definition = getPatternDefinition(settings.patternId);
  const footprint = getFixedPatternFootprint(settings);
  const ranges = getFixedPatternOffsetRanges(
    settings,
    gridMetrics.columns,
    gridMetrics.rows,
  );

  const updateOffset = (
    axis: 'xOffset' | 'yOffset',
    value: number,
  ) => {
    const range = axis === 'xOffset' ? ranges.x : ranges.y;

    setFixedSeedPattern({
      ...settings,
      placement: {
        ...settings.placement,
        [axis]: clampInteger(value, range.min, range.max),
      },
    });
  };

  return (
    <div className="instrument-fixed-seed-controls">
      <ControlSummary
        detail={`${footprint.width} × ${footprint.height}`}
        title={definition.name}
      >
        <Button
          aria-label="Browse pattern catalog"
          icon={<BookOpen aria-hidden="true" size={14} strokeWidth={2.4} />}
          onClick={onPatternCatalogueOpen}
        >
          Browse
        </Button>
      </ControlSummary>

      <OffsetControl
        axis="xOffset"
        label="X Offset"
        max={ranges.x.max}
        min={ranges.x.min}
        value={settings.placement.xOffset}
        onInteractionEnd={endPreview}
        onInteractionStart={beginPreview}
        onValueChange={updateOffset}
      />
      <OffsetControl
        axis="yOffset"
        label="Y Offset"
        max={ranges.y.max}
        min={ranges.y.min}
        value={settings.placement.yOffset}
        onInteractionEnd={endPreview}
        onInteractionStart={beginPreview}
        onValueChange={updateOffset}
      />
    </div>
  );
}

function OffsetControl({
  axis,
  label,
  max,
  min,
  onInteractionEnd,
  onInteractionStart,
  onValueChange,
  value,
}: {
  axis: 'xOffset' | 'yOffset';
  label: string;
  max: number;
  min: number;
  onInteractionEnd: () => void;
  onInteractionStart: () => void;
  onValueChange: (axis: 'xOffset' | 'yOffset', value: number) => void;
  value: number;
}) {
  const updateValue = (nextValue: number) => {
    onInteractionStart();
    onValueChange(axis, nextValue);
  };

  return (
    <ControlRow className="seed-parameter-row">
      <span>{label}</span>
      <Slider
        aria-label={`Pattern ${label.toLocaleLowerCase()}`}
        max={max}
        min={min}
        step={1}
        value={clampInteger(value, min, max)}
        valueInput={{
          ariaLabel: `Pattern ${label.toLocaleLowerCase()} value`,
          onBlur: onInteractionEnd,
          onChange: updateValue,
          onInteractionEnd,
          onInteractionStart,
        }}
        onBlur={onInteractionEnd}
        onKeyUp={onInteractionEnd}
        onPointerCancel={onInteractionEnd}
        onPointerDown={onInteractionStart}
        onPointerUp={onInteractionEnd}
      />
    </ControlRow>
  );
}

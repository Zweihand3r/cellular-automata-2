import { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  AGE_GRADIENT_PRESETS,
  DECAY_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_PRESETS,
  NEIGHBOR_GRADIENT_ARCHETYPES,
  matchesAgeGradientPreset,
  matchesDecayGradientPreset,
  type AgeGradientArchetypeId,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type DecayGradientPreset,
  type NeighborGradientArchetypeId,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { IconButton } from '../components/IconButton';
import { ScreenBackButton } from '../components/ScreenBackButton';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { DecayVisualControls } from '../sections/visual/DecayVisualControls';
import { EventVisualControls } from '../sections/visual/EventVisualControls';
import { LineageStrengthControl } from '../sections/visual/LineageStrengthControl';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { NeighborCountVisualControls } from '../sections/visual/NeighborCountVisualControls';
import { ShadingModeSelect } from '../sections/visual/ShadingModeSelect';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import './VisualCustomizationScreen.css';

type VisualCustomizationScreenProps = {
  onBack: () => void;
};

export function VisualCustomizationScreen({ onBack }: VisualCustomizationScreenProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [selectedAgeArchetype, setSelectedAgeArchetype] =
    useState<AgeGradientArchetypeSelection>('any');
  const [selectedDecayArchetype, setSelectedDecayArchetype] =
    useState<DecayGradientArchetypeSelection>('any');
  const [selectedNeighborArchetype, setSelectedNeighborArchetype] =
    useState<NeighborGradientArchetypeSelection>('any');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const neighborCountTarget = useInstrumentStore((state) => state.neighborCountTarget);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const decayAliveColor = useInstrumentStore((state) => state.decayAliveColor);
  const decayGradientStops = useInstrumentStore((state) => state.decayGradientStops);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const randomizeAgeGradient = useInstrumentStore((state) => state.randomizeAgeGradient);
  const randomizeNeighborGradient = useInstrumentStore(
    (state) => state.randomizeNeighborGradient,
  );
  const randomizeDecayGradient = useInstrumentStore((state) => state.randomizeDecayGradient);
  const selectAgeGradientPreset = useInstrumentStore((state) => state.selectAgeGradientPreset);
  const selectDecayGradientPreset = useInstrumentStore(
    (state) => state.selectDecayGradientPreset,
  );
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setDecayAliveColor = useInstrumentStore((state) => state.setDecayAliveColor);

  const scrollToTop = () => {
    contentRef.current?.scrollTo({
      behavior: 'smooth',
      top: 0,
    });
  };

  const handleAgeRandomize = () => {
    randomizeAgeGradient(
      selectedAgeArchetype === 'any' ? undefined : selectedAgeArchetype,
    );
  };

  const handleDecayRandomize = () => {
    randomizeDecayGradient(
      selectedDecayArchetype === 'any' ? undefined : selectedDecayArchetype,
    );
  };

  const handleNeighborRandomize = () => {
    randomizeNeighborGradient(
      selectedNeighborArchetype === 'any' ? undefined : selectedNeighborArchetype,
    );
  };
  const showsTrailControls =
    shadingMode !== 'event' &&
    shadingMode !== 'decay' &&
    !(shadingMode === 'neighbor-count' && neighborCountTarget === 'dead');
  const showsLineageStrength =
    lineageColorEnabled &&
    (
      shadingMode === 'mono' ||
      shadingMode === 'age' ||
      shadingMode === 'neighbor-count'
    );

  return (
    <div className="visual-customization-screen">
      <div className="visual-customization-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Visual customization</span>
          </div>
        </div>
      </div>

      <div
        ref={contentRef}
        className="visual-customization-content"
      >
        <div className="visual-customization-editor">
          <label className="age-background-row">
            <span>Background</span>
            <input
              type="color"
              value={backgroundColor}
              onChange={(event) => setBackgroundColor(event.currentTarget.value)}
            />
          </label>

          <ShadingModeSelect />

          {shadingMode === 'age' && (
            <VisualRandomizerControls
              ariaLabel="Age randomizer archetype"
              buttonLabel="Randomize age gradient"
              options={AGE_GRADIENT_ARCHETYPES}
              value={selectedAgeArchetype}
              onChange={(value) => setSelectedAgeArchetype(value)}
              onRandomize={handleAgeRandomize}
            />
          )}
          {shadingMode === 'neighbor-count' && (
            <VisualRandomizerControls
              ariaLabel="Neighbor randomizer archetype"
              buttonLabel="Randomize neighbor gradient"
              options={NEIGHBOR_GRADIENT_ARCHETYPES}
              value={selectedNeighborArchetype}
              onChange={(value) => setSelectedNeighborArchetype(value)}
              onRandomize={handleNeighborRandomize}
            />
          )}
          {shadingMode === 'decay' && (
            <VisualRandomizerControls
              ariaLabel="Decay randomizer archetype"
              buttonLabel="Randomize decay gradient"
              options={DECAY_GRADIENT_ARCHETYPES}
              value={selectedDecayArchetype}
              onChange={(value) => setSelectedDecayArchetype(value)}
              onRandomize={handleDecayRandomize}
            />
          )}

          {shadingMode === 'mono' && (
            <>
              <MonoVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <TrailVisualControls />
            </>
          )}
          {shadingMode === 'event' && <EventVisualControls />}
          {shadingMode === 'age' && (
            <>
              <AgeVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <TrailVisualControls />
            </>
          )}
          {shadingMode === 'neighbor-count' && (
            <>
              <NeighborCountVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              {showsTrailControls && <TrailVisualControls />}
            </>
          )}
          {shadingMode === 'decay' && (
            <>
              <label className="age-background-row">
                <span>Alive color</span>
                <input
                  type="color"
                  value={decayAliveColor}
                  onChange={(event) => setDecayAliveColor(event.currentTarget.value)}
                />
              </label>

              <DecayVisualControls />
            </>
          )}
        </div>

        {shadingMode === 'age' && (
          <AgePresetList
            ageGradientStops={ageGradientStops}
            ageLength={ageLength}
            ageLoop={ageLoop}
            backgroundColor={backgroundColor}
            onSelectPreset={selectAgeGradientPreset}
          />
        )}
        {shadingMode === 'decay' && (
          <DecayPresetList
            backgroundColor={backgroundColor}
            decayAliveColor={decayAliveColor}
            decayGradientStops={decayGradientStops}
            decayLength={decayLength}
            decayLoop={decayLoop}
            onSelectPreset={selectDecayGradientPreset}
          />
        )}
      </div>

      <IconButton
        className="age-scroll-top"
        label="Scroll to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </IconButton>
    </div>
  );
}

type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
type NeighborGradientArchetypeSelection = 'any' | NeighborGradientArchetypeId;
type AgePresetListProps = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  backgroundColor: string;
  onSelectPreset: (preset: AgeGradientPreset) => void;
};

function AgePresetList({
  ageGradientStops,
  ageLength,
  ageLoop,
  backgroundColor,
  onSelectPreset,
}: AgePresetListProps) {
  return (
    <div className="age-preset-list">
      {AGE_GRADIENT_PRESETS.map((preset) => {
        const isActive = matchesAgeGradientPreset(
          ageGradientStops,
          ageLength,
          ageLoop,
          backgroundColor,
          preset,
        );

        return (
          <button
            key={preset.id}
            type="button"
            className={`age-preset-item ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectPreset(preset)}
          >
            <span className="age-preset-main">
              <span>{preset.name}</span>
              <span>
                <span
                  className="age-preset-background-swatch"
                  aria-hidden="true"
                  style={{ backgroundColor: preset.backgroundColor }}
                />
                {formatAgePresetMeta(preset)}
              </span>
            </span>
            <span
              className="age-preset-strip"
              style={{ background: createGradientPreview(preset.stops) }}
            />
          </button>
        );
      })}
    </div>
  );
}

type DecayPresetListProps = {
  backgroundColor: string;
  decayAliveColor: string;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  onSelectPreset: (preset: DecayGradientPreset) => void;
};

function DecayPresetList({
  backgroundColor,
  decayAliveColor,
  decayGradientStops,
  decayLength,
  decayLoop,
  onSelectPreset,
}: DecayPresetListProps) {
  return (
    <div className="age-preset-list">
      {DECAY_GRADIENT_PRESETS.map((preset) => {
        const isActive = matchesDecayGradientPreset(
          decayGradientStops,
          decayLength,
          decayLoop,
          backgroundColor,
          decayAliveColor,
          preset,
        );

        return (
          <button
            key={preset.id}
            type="button"
            className={`age-preset-item ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectPreset(preset)}
          >
            <span className="age-preset-main">
              <span>{preset.name}</span>
              <span>
                <span
                  className="age-preset-background-swatch"
                  aria-hidden="true"
                  style={{ backgroundColor: preset.backgroundColor }}
                />
                <span
                  className="age-preset-background-swatch"
                  aria-hidden="true"
                  style={{ backgroundColor: preset.aliveColor }}
                />
                {formatDecayPresetMeta(preset)}
              </span>
            </span>
            <span
              className="age-preset-strip"
              style={{ background: createGradientPreview(preset.stops) }}
            />
          </button>
        );
      })}
    </div>
  );
}

function formatAgePresetMeta(preset: AgeGradientPreset) {
  return `${preset.ageLength} steps / ${preset.ageLoop ? 'loop' : 'hold'}`;
}

function formatDecayPresetMeta(preset: DecayGradientPreset) {
  return `${preset.decayLength} steps / ${preset.decayLoop ? 'loop' : 'hold'}`;
}

function createGradientPreview(stops: AgeGradientStop[]) {
  const gradientStops = stops
    .slice()
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

import { useCallback, useRef } from 'react';
import { Activity, ArrowUp, Clock } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  AGE_GRADIENT_PRESETS,
  DECAY_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_PRESETS,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  matchesAgeGradientPreset,
  matchesDecayGradientPreset,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientPreset,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ToolbarButton } from '../components/ToolbarButton';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { LockToggle } from '../components/LockToggle';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { RandomizerLockToolbarButton } from '../components/RandomizerLockToolbarButton';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { LineageStrengthControl } from '../sections/lineage/LineageStrengthControl';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { DecayVisualControls } from '../sections/visual/DecayVisualControls';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { ShadingModeSelect } from '../sections/visual/ShadingModeSelect';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import './VisualCustomizationScreen.css';

type VisualCustomizationScreenProps = {
  onBack: () => void;
};

export function VisualCustomizationScreen({ onBack }: VisualCustomizationScreenProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const scrollMemoryRef = useClosedPanelScrollMemory('visual-customization');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const decayAliveColor = useInstrumentStore((state) => state.decayAliveColor);
  const decayGradientStops = useInstrumentStore((state) => state.decayGradientStops);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const selectAgeGradientPreset = useInstrumentStore((state) => state.selectAgeGradientPreset);
  const selectDecayGradientPreset = useInstrumentStore(
    (state) => state.selectDecayGradientPreset,
  );
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setDecayAliveColor = useInstrumentStore((state) => state.setDecayAliveColor);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const selectedAgeArchetype = useRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedDecayArchetype = useRandomizerStore(
    (state) => state.archetypes.decayGradient,
  );
  const selectedLifecycleArchetype = useRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  const setContentRef = useCallback((element: HTMLDivElement | null) => {
    contentRef.current = element;
    scrollMemoryRef(element);
  }, [scrollMemoryRef]);
  const {
    scrollbar,
    setScrollElement: setContentRefWithScrollbar,
  } = useOverlayScrollbar<HTMLDivElement>(setContentRef);

  const scrollToTop = () => {
    contentRef.current?.scrollTo({
      behavior: 'smooth',
      top: 0,
    });
  };

  const handleAgeRandomize = () => {
    randomizeAgeGradient();
  };

  const handleDecayRandomize = () => {
    randomizeDecayGradient();
  };

  const handleLifecycleRandomize = () => {
    randomizeLifecycleGradient();
  };

  const showsLineageStrength = lineageColorEnabled;

  return (
    <div className="visual-customization-screen overlay-scrollbar-host">
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="visual-lock" target="visual" />,
          shadingMode === 'lifecycle'
            ? (
            <CollapseSectionsButton
              key="collapse"
              sectionIds={[
                'visual-lifecycle-age',
                'visual-lifecycle-decay',
              ]}
            />
            )
            : null,
        ]}
        className="visual-customization-header"
        title="Visual customization"
        onBack={onBack}
      />

      <div
        className="visual-customization-content"
        ref={setContentRefWithScrollbar}
      >
        <div className="visual-customization-editor">
          <div className="age-background-row">
            <span className="visual-lock-label">
              <span>Background</span>
              <LockToggle target="backgroundColor" />
            </span>
            <input
              aria-label="Background color"
              type="color"
              value={backgroundColor}
              onChange={(event) => setBackgroundColor(event.currentTarget.value)}
            />
          </div>

          <ShadingModeSelect />

          {shadingMode === 'age' && (
            <VisualRandomizerControls
              ariaLabel="Age randomizer archetype"
              buttonLabel="Randomize age gradient"
              options={AGE_GRADIENT_ARCHETYPES}
              value={selectedAgeArchetype}
              onChange={(value) => setRandomizerArchetype('ageGradient', value)}
              onRandomize={handleAgeRandomize}
            />
          )}
          {shadingMode === 'decay' && (
            <VisualRandomizerControls
              ariaLabel="Decay randomizer archetype"
              buttonLabel="Randomize decay gradient"
              options={DECAY_GRADIENT_ARCHETYPES}
              value={selectedDecayArchetype}
              onChange={(value) => setRandomizerArchetype('decayGradient', value)}
              onRandomize={handleDecayRandomize}
            />
          )}
          {shadingMode === 'lifecycle' && (
            <VisualRandomizerControls
              ariaLabel="Lifecycle randomizer archetype"
              buttonLabel="Randomize lifecycle gradients"
              options={LIFECYCLE_GRADIENT_ARCHETYPES}
              value={selectedLifecycleArchetype}
              onChange={(value) => setRandomizerArchetype('lifecycleGradient', value)}
              onRandomize={handleLifecycleRandomize}
            />
          )}

          {shadingMode === 'mono' && (
            <>
              <MonoVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <TrailVisualControls />
            </>
          )}
          {shadingMode === 'age' && (
            <>
              <AgeVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <TrailVisualControls />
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
              {showsLineageStrength && <LineageStrengthControl />}
            </>
          )}
          {shadingMode === 'lifecycle' && (
            <>
              <div className="lifecycle-gradient-sections">
                <CollapsibleSection
                  className="lifecycle-gradient-section"
                  icon={Activity}
                  sectionId="visual-lifecycle-age"
                  title="Age Gradient"
                >
                  <AgeVisualControls />
                </CollapsibleSection>
                <CollapsibleSection
                  className="lifecycle-gradient-section"
                  icon={Clock}
                  sectionId="visual-lifecycle-decay"
                  title="Decay Gradient"
                >
                  <DecayVisualControls />
                </CollapsibleSection>
              </div>
              {showsLineageStrength && <LineageStrengthControl />}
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

      <ToolbarButton
        className="age-scroll-top"
        label="Scroll to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </ToolbarButton>
      {scrollbar}
    </div>
  );
}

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

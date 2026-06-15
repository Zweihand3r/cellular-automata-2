import { useRef, useState } from 'react';
import { ArrowUp, Shuffle } from 'lucide-react';
import {
  DECAY_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_PRESETS,
  matchesDecayGradientPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type DecayGradientPreset,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { DecayVisualControls } from '../sections/visual/DecayVisualControls';
import './AgePresetsScreen.css';

export function DecayPresetsScreen() {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [selectedArchetype, setSelectedArchetype] =
    useState<DecayGradientArchetypeSelection>('any');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const decayAliveColor = useInstrumentStore((state) => state.decayAliveColor);
  const decayGradientStops = useInstrumentStore((state) => state.decayGradientStops);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const randomizeDecayGradient = useInstrumentStore((state) => state.randomizeDecayGradient);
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

  const handleRandomize = () => {
    randomizeDecayGradient(selectedArchetype === 'any' ? undefined : selectedArchetype);
  };

  return (
    <div className="age-presets-screen">
      <div className="age-presets-header">
        <div className="panel-screen-title">
          <span>Decay Customization</span>
        </div>

        <div className="age-randomizer-controls">
          <select
            className="visual-select age-archetype-select"
            aria-label="Decay randomizer archetype"
            value={selectedArchetype}
            onChange={(event) =>
              setSelectedArchetype(event.currentTarget.value as DecayGradientArchetypeSelection)
            }
          >
            <option value="any">Any</option>
            {DECAY_GRADIENT_ARCHETYPES.map((archetype) => (
              <option key={archetype.id} value={archetype.id}>
                {archetype.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-button"
            aria-label="Randomize decay gradient"
            data-tooltip="Randomize decay gradient"
            title="Randomize decay gradient"
            onClick={handleRandomize}
          >
            <Shuffle size={18} strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <div
        ref={contentRef}
        className="age-presets-content"
      >
        <div className="age-presets-editor">
          <label className="age-background-row">
            <span>Background</span>
            <input
              type="color"
              value={backgroundColor}
              onChange={(event) => setBackgroundColor(event.currentTarget.value)}
            />
          </label>

          <label className="age-background-row">
            <span>Alive color</span>
            <input
              type="color"
              value={decayAliveColor}
              onChange={(event) => setDecayAliveColor(event.currentTarget.value)}
            />
          </label>

          <DecayVisualControls />
        </div>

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
                onClick={() => selectDecayGradientPreset(preset)}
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
                    {formatPresetMeta(preset)}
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
      </div>

      <button
        type="button"
        className="icon-button age-scroll-top"
        aria-label="Scroll decay presets to top"
        data-tooltip="Scroll to top"
        title="Scroll to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </button>
    </div>
  );
}

type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;

function formatPresetMeta(preset: DecayGradientPreset) {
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

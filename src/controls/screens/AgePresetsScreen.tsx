import { useRef, useState } from 'react';
import { ArrowUp, Shuffle } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  AGE_GRADIENT_PRESETS,
  matchesAgeGradientPreset,
  type AgeGradientArchetypeId,
  type AgeGradientPreset,
  type AgeGradientStop,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import './AgePresetsScreen.css';

export function AgePresetsScreen() {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [selectedArchetype, setSelectedArchetype] =
    useState<AgeGradientArchetypeSelection>('any');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const randomizeAgeGradient = useInstrumentStore((state) => state.randomizeAgeGradient);
  const selectAgeGradientPreset = useInstrumentStore((state) => state.selectAgeGradientPreset);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);

  const scrollToTop = () => {
    contentRef.current?.scrollTo({
      behavior: 'smooth',
      top: 0,
    });
  };

  const handleRandomize = () => {
    randomizeAgeGradient(selectedArchetype === 'any' ? undefined : selectedArchetype);
  };

  return (
    <div className="age-presets-screen">
      <div className="age-presets-header">
        <div className="panel-screen-title">
          <span>Age Customization</span>
        </div>

        <div className="age-randomizer-controls">
          <select
            className="visual-select age-archetype-select"
            aria-label="Age randomizer archetype"
            value={selectedArchetype}
            onChange={(event) =>
              setSelectedArchetype(event.currentTarget.value as AgeGradientArchetypeSelection)
            }
          >
            <option value="any">Any</option>
            {AGE_GRADIENT_ARCHETYPES.map((archetype) => (
              <option key={archetype.id} value={archetype.id}>
                {archetype.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-button"
            aria-label="Randomize age gradient"
            data-tooltip="Randomize age gradient"
            title="Randomize age gradient"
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

          <AgeVisualControls />
        </div>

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
                onClick={() => selectAgeGradientPreset(preset)}
              >
                <span className="age-preset-main">
                  <span>{preset.name}</span>
                  <span>
                    <span
                      className="age-preset-background-swatch"
                      aria-hidden="true"
                      style={{ backgroundColor: preset.backgroundColor }}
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
        aria-label="Scroll age presets to top"
        data-tooltip="Scroll to top"
        title="Scroll to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </button>
    </div>
  );
}

type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;

function formatPresetMeta(preset: AgeGradientPreset) {
  return `${preset.ageLength} steps / ${preset.ageLoop ? 'loop' : 'hold'}`;
}

function createGradientPreview(stops: AgeGradientStop[]) {
  const gradientStops = stops
    .slice()
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

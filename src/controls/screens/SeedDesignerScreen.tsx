import { Grid2x2Check, Sprout } from 'lucide-react';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  clampSeedParameters,
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import type { SeedParameterValues, SeedPatternId, SeedPreset } from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { ScreenBackButton } from '../components/ScreenBackButton';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { SeedParameterControls } from '../sections/SeedSection';
import './SeedDesignerScreen.css';

const PRESET_FAMILIES = ['Random', 'Lines', 'Lattice', 'Geometry'] as const;

type SeedDesignerScreenProps = {
  onBack: () => void;
};

export function SeedDesignerScreen({ onBack }: SeedDesignerScreenProps) {
  const contentRef = useClosedPanelScrollMemory('seed-designer');
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const selectSeedPattern = useInstrumentStore((state) => state.selectSeedPattern);
  const selectSeedPreset = useInstrumentStore((state) => state.selectSeedPreset);
  const setSeedValue = useInstrumentStore((state) => state.setSeedValue);
  const pattern = getSeedPattern(seedPatternId);

  return (
    <div className="seed-designer-screen">
      <div className="seed-designer-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Seed Designer</span>
            <span className="panel-screen-meta">{pattern.family}</span>
          </div>
        </div>
      </div>

      <div
        className="seed-designer-content"
        ref={contentRef}
      >
        <div className="seed-designer-editor">
          <label className="select-row">
            <span>Mode</span>
            <select
              className="visual-select"
              value={seedPatternId}
              onChange={(event) =>
                selectSeedPattern(event.currentTarget.value as typeof seedPatternId)
              }
            >
              {SEED_PATTERNS.map((seedPattern) => (
                <option key={seedPattern.id} value={seedPattern.id}>
                  {seedPattern.name}
                </option>
              ))}
            </select>
          </label>

          {pattern.stochastic && (
            <div className="seed-value-row">
              <label>
                <span>Seed value</span>
                <input
                  type="text"
                  value={seedValue}
                  onChange={(event) => setSeedValue(event.currentTarget.value)}
                />
              </label>
              <Button
                aria-label="Reroll seed"
                icon={<Sprout size={18} strokeWidth={2.25} />}
                onClick={rerollSeed}
              />
            </div>
          )}

          <SeedParameterControls
            gridMetrics={gridMetrics}
            parameters={seedParameters}
            patternId={seedPatternId}
          />

          <div className="seed-designer-actions">
            <Button
              icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
              onClick={applyCurrentSeed}
            >
              Apply
            </Button>
            {pattern.stochastic && (
              <Button
                icon={<Sprout size={14} strokeWidth={2.4} />}
                onClick={rerollSeed}
              >
                Reroll
              </Button>
            )}
          </div>
        </div>

        <div className="seed-preset-list">
          {PRESET_FAMILIES.map((family) => (
            <div key={family} className="seed-preset-group">
              <h2>{family}</h2>
              {SEED_PRESETS.filter((preset) => preset.family === family).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`seed-preset-item ${
                    matchesSeedPreset(preset, seedPatternId, seedParameters, gridMetrics)
                      ? 'is-active'
                      : ''
                  }`}
                  onClick={() => selectSeedPreset(preset)}
                >
                  <span>{preset.name}</span>
                  <span>{getSeedPattern(preset.patternId).name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function matchesSeedPreset(
  preset: SeedPreset,
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  if (preset.patternId !== patternId) {
    return false;
  }

  const presetParameters = clampSeedParameters(preset.patternId, preset.parameters, gridMetrics);

  return Object.entries(presetParameters).every(([id, value]) => parameters[id] === value);
}

import { useState } from 'react';
import { CELL_SIZE_OPTIONS } from '../constants/options';
import { RULE_PRESETS } from '../constants/rulePresets';
import type { GridMetrics } from '../simulation/engine/AutomataEngine';
import {
  formatRule,
  matchesRule,
  neighborCounts,
  type LifeLikeRule,
  type NeighborCount,
} from '../simulation/rules/lifeLikeRule';

export type ControlPanelProps = {
  isPlaying: boolean;
  speed: number;
  cellSize: number;
  wrapGrid: boolean;
  rule: LifeLikeRule;
  gridMetrics: GridMetrics;
  onClose: () => void;
  onPlayToggle: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
  onCellSizeChange: (cellSize: number) => void;
  onWrapGridChange: (wrapGrid: boolean) => void;
  onToggleBirthCount: (count: NeighborCount) => void;
  onToggleSurvivalCount: (count: NeighborCount) => void;
  onRulePresetSelect: (rule: LifeLikeRule) => void;
};

type PanelScreen = 'home' | 'rule-presets';

export function ControlPanel({
  isPlaying,
  speed,
  cellSize,
  wrapGrid,
  rule,
  gridMetrics,
  onClose,
  onPlayToggle,
  onRandomize,
  onSpeedChange,
  onCellSizeChange,
  onWrapGridChange,
  onToggleBirthCount,
  onToggleSurvivalCount,
  onRulePresetSelect,
}: ControlPanelProps) {
  const [screen, setScreen] = useState<PanelScreen>('home');
  const matchingPreset = RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleLabel = `${ruleName} ${formatRule(rule)}`;

  const selectRulePreset = (preset: LifeLikeRule) => {
    onRulePresetSelect(preset);
    setScreen('home');
  };

  return (
    <section id="transport-panel" className="control-panel" aria-label="Instrument controls">
      {screen === 'home' ? (
        <>
          <div className="control-panel-title">
            <span>Living Canvas</span>
            <span className="control-panel-meta">{ruleLabel}</span>
          </div>

          <button
            type="button"
            className="panel-close"
            aria-label="Close controls"
            onClick={onClose}
          />

          <div className="control-group">
            <h2>Transport</h2>
            <div className="transport-actions">
              <button type="button" className="primary-action" onClick={onPlayToggle}>
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button type="button" className="secondary-action" onClick={onRandomize}>
                Randomize
              </button>
            </div>

            <label className="control-row">
              <span>Speed</span>
              <input
                type="range"
                min="1"
                max="60"
                value={speed}
                onChange={(event) => onSpeedChange(Number(event.currentTarget.value))}
              />
              <output>{speed} steps/s</output>
            </label>
          </div>

          <div className="control-group">
            <h2>Grid</h2>
            <label className="control-row">
              <span>Cell size</span>
              <input
                type="range"
                min="0"
                max={CELL_SIZE_OPTIONS.length - 1}
                step="1"
                value={CELL_SIZE_OPTIONS.indexOf(cellSize)}
                onChange={(event) => {
                  onCellSizeChange(CELL_SIZE_OPTIONS[Number(event.currentTarget.value)]);
                }}
              />
              <output>{cellSize}px</output>
            </label>
            <div className="grid-readout" aria-label="Current grid dimensions">
              {gridMetrics.columns} x {gridMetrics.rows} cells
            </div>
            <label className="toggle-row">
              <span>Wrap grid</span>
              <input
                type="checkbox"
                checked={wrapGrid}
                onChange={(event) => onWrapGridChange(event.currentTarget.checked)}
              />
            </label>
          </div>

          <div className="control-group">
            <h2>Rule</h2>
            <div className="rule-summary">
              <span>{ruleLabel}</span>
              <button type="button" className="secondary-action" onClick={() => setScreen('rule-presets')}>
                Presets
              </button>
            </div>

            <RuleCountRow
              activeCounts={rule.birth}
              label="Birth"
              onToggleCount={onToggleBirthCount}
            />
            <RuleCountRow
              activeCounts={rule.survival}
              label="Survival"
              onToggleCount={onToggleSurvivalCount}
            />
          </div>
        </>
      ) : (
        <>
          <div className="control-panel-title preset-title">
            <button type="button" className="panel-back" onClick={() => setScreen('home')}>
              Back
            </button>
            <span>Rule Presets</span>
          </div>

          <button
            type="button"
            className="panel-close"
            aria-label="Close controls"
            onClick={onClose}
          />

          <div className="preset-list">
            {RULE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`preset-item ${matchesRule(rule, preset) ? 'is-active' : ''}`}
                onClick={() => selectRulePreset(preset)}
              >
                <span>{preset.name}</span>
                <span>{formatRule(preset)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

type RuleCountRowProps = {
  label: string;
  activeCounts: NeighborCount[];
  onToggleCount: (count: NeighborCount) => void;
};

function RuleCountRow({ label, activeCounts, onToggleCount }: RuleCountRowProps) {
  return (
    <div className="rule-count-row">
      <span>{label}</span>
      <div className="rule-count-grid">
        {neighborCounts.map((count) => {
          const isActive = activeCounts.includes(count);

          return (
            <button
              key={count}
              type="button"
              className={`count-toggle ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onToggleCount(count)}
            >
              {count}
            </button>
          );
        })}
      </div>
    </div>
  );
}

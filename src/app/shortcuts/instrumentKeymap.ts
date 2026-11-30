import {
  getVisualCompositionRecipe,
  type VisualCompositionId,
} from '../../constants/visualCompositions';
import type { InstrumentViewMode } from '../../constants/instrumentModes';
import {
  createControlCombo,
  createKeyCombo,
  getControlDisplayLabel,
  type ControlDisplay,
} from '../../controls/components/domain/reference/controlReferenceModel';
import type { BrushShape } from '../../simulation/brush/brushTypes';
import type { StandardRuleNeighborhoodId } from '../../simulation/rules/ruleNeighborhood';
import { isVolumeSeedStochastic } from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  activateFixedBrushPatternWithRulePolicy,
  reseedCanvasWithPatternRulePolicy,
} from '../../state/patternSeedActions';
import { useCanvasExportStore } from '../../state/useCanvasExportStore';
import { useGridSelectionStore } from '../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { setInstrumentViewMode } from '../../state/useInstrumentViewMode';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { useUiStore } from '../../state/useUiStore';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import type { VolumeNeighborhoodId } from '../../state/volume/volumeTypes';
import { clamp } from '../../utilities/numberUtils';

/**
 * The instrument's single keymap. Each entry drives both the keyboard handler
 * (when it has triggers and a run) and the Shortcuts screen; display-only
 * entries document input handled elsewhere (mouse, console, clipboard events).
 *
 * Matching: Q/W/E, digits, brackets, punctuation, and Alt combinations use
 * physical keys (`code`) so their positions hold on any layout and macOS Option
 * cannot change them; other letters use the typed character (`key`) so their
 * mnemonics follow the layout.
 */

export type ShortcutView = InstrumentViewMode;

export const MIN_SPEED_STEPS_PER_SECOND = 1;
export const MAX_SPEED_STEPS_PER_SECOND = 60;
export type ShortcutGroupId =
  | 'playback'
  | 'generate'
  | 'number-row'
  | 'tools'
  | 'view'
  | 'session'
  | 'panel';
export type ShortcutDigitBank = 'plain' | 'shift' | 'alt';

type ShortcutTrigger = {
  shift?: boolean | 'any';
  alt?: boolean;
  /** Ctrl, or Cmd on macOS. */
  ctrl?: boolean;
} & ({ code: string } | { key: string });

type ShortcutContext = {
  event: KeyboardEvent;
  view: ShortcutView;
};

export type ShortcutEntry = {
  id: string;
  group: ShortcutGroupId;
  input: ControlDisplay;
  label: string;
  views: readonly ShortcutView[];
  /** Sub-heading within the group, such as Brush or Flying. */
  section?: string;
  /** A Shift (or other) variant shown indented under the entry before it. */
  variant?: boolean;
  digit?: { bank: ShortcutDigitBank; column: number; short: string };
  triggers?: readonly ShortcutTrigger[];
  /** Runs in the bubble phase so popovers and selection handle Esc first. */
  bubble?: boolean;
  /** Return false to leave the event alone (no preventDefault). */
  run?: (context: ShortcutContext) => boolean | void;
};

export type ShortcutGroup = {
  id: ShortcutGroupId;
  title: string;
  notes?: Partial<Record<ShortcutView, string>>;
};

export const SHORTCUT_VIEWS: readonly { value: ShortcutView; label: string }[] = [
  { value: '2d', label: '2D' },
  { value: '2.5d', label: '2.5D' },
  { value: '3d', label: '3D' },
];

export const SHORTCUT_GROUPS: readonly ShortcutGroup[] = [
  { id: 'playback', title: 'Playback' },
  {
    id: 'generate',
    title: 'Generate',
    notes: {
      '3d': 'Seed settings wait for Apply or T. Rule and visual changes affect the current volume without rebuilding it.',
    },
  },
  { id: 'number-row', title: 'Number row' },
  { id: 'tools', title: 'Tools' },
  { id: 'view', title: 'View' },
  {
    id: 'session',
    title: 'Session',
    notes: {
      '2d': 'History restores saved configurations, not cells: Clear and Re-seed cannot be undone.',
      '2.5d': 'History restores saved configurations, not cells: Clear and Re-seed cannot be undone.',
      '3d': 'History restores saved configurations, not cells: Clear and Re-seed cannot be undone.',
    },
  },
  { id: 'panel', title: 'Panel and app' },
];

const ALL: readonly ShortcutView[] = ['2d', '2.5d', '3d'];
const FLAT_FAMILY: readonly ShortcutView[] = ['2d', '2.5d'];
const FLAT: readonly ShortcutView[] = ['2d'];
const SPATIAL: readonly ShortcutView[] = ['2.5d', '3d'];

const key = (label: string): ControlDisplay => ({ type: 'key', label });
const keys = (...labels: string[]): ControlDisplay => ({ type: 'keys', labels });
const leftButton: ControlDisplay = { type: 'mouse-button', button: 'left', label: 'LMB' };
const middleButton: ControlDisplay = { type: 'mouse-button', button: 'middle', label: 'MMB' };
const rightButton: ControlDisplay = { type: 'mouse-button', button: 'right', label: 'RMB' };
const wheel: ControlDisplay = { type: 'mouse-wheel', label: 'Mouse wheel' };

const flat = () => useInstrumentStore.getState();
const volume = () => useVolumeInstrumentStore.getState();
const randomizer = (view: ShortcutView) => (
  view === '3d' ? useVolumeRandomizerStore.getState() : useRandomizerStore.getState()
);

function changeSpeed(view: ShortcutView, event: KeyboardEvent, step: number) {
  const state = view === '3d' ? volume() : flat();
  const direction = event.code === 'BracketRight' ? 1 : -1;
  state.setSpeed(clamp(
    state.speed + direction * step,
    MIN_SPEED_STEPS_PER_SECOND,
    MAX_SPEED_STEPS_PER_SECOND,
  ));
}

function applyComposition(view: ShortcutView, composition: VisualCompositionId) {
  const state = view === '3d' ? volume() : flat();
  const recipe = getVisualCompositionRecipe(composition);
  state.setVisualLayers({
    ...recipe.visualLayers,
    refractory: state.visualLayers.refractory,
  });
  if (recipe.trailOnset !== undefined) state.setTrailOnset(recipe.trailOnset);
}

function selectBrushShape(shape: BrushShape) {
  const state = flat();
  state.setActiveCanvasTool('brush');
  if (shape === 'custom') state.useCustomBrush();
  else if (shape === 'pattern') void activateFixedBrushPatternWithRulePolicy();
  else void state.setBrushShape(shape);
}

function reseed(view: ShortcutView) {
  if (view !== '3d') {
    void reseedCanvasWithPatternRulePolicy();
    return;
  }
  const state = volume();
  if (isVolumeSeedStochastic(state.seedPatternId, state.seedAgeStampMode)) state.reseedVolume();
  else state.applySeed();
}

/** Focus inside the panel, a popover, or a list keeps Tab for focus movement. */
function isFocusNavigationTarget(target: EventTarget | null) {
  return target instanceof Element
    && target.closest('#transport-panel, [role="dialog"], [role="menu"], [role="listbox"]') !== null;
}

const COMPOSITION_DIGITS: readonly [VisualCompositionId, string, string][] = [
  ['base-only', 'Base', 'Base only composition'],
  ['age', 'Age', 'Age composition'],
  ['age-trails', 'Age+Trails', 'Age + Trails composition'],
  ['trails', 'Trails', 'Trails composition'],
];
const FLAT_NEIGHBORHOOD_DIGITS: readonly [StandardRuleNeighborhoodId, string, string][] = [
  ['von-neumann4', 'VN 4', 'Von Neumann 4 neighbourhood'],
  ['moore8', 'Moore 8', 'Moore 8 neighbourhood'],
  ['von-neumann12', 'VN 12', 'Von Neumann 12 neighbourhood'],
  ['moore24', 'Moore 24', 'Moore 24 neighbourhood'],
];
const VOLUME_NEIGHBORHOOD_DIGITS: readonly [VolumeNeighborhoodId, string, string][] = [
  ['von-neumann-6', 'VN 6', 'Von Neumann 6 neighbourhood'],
  ['moore-26', 'Moore 26', 'Moore 26 neighbourhood'],
];
const BRUSH_DIGITS: readonly [BrushShape, string, string][] = [
  ['square', 'Square', 'Square brush'],
  ['diamond', 'Diamond', 'Diamond brush'],
  ['circle', 'Circle', 'Circle brush'],
  ['custom', 'Procedural', 'Procedural brush'],
  ['pattern', 'Pattern', 'Pattern brush'],
];

const digitCode = (digit: number) => `Digit${digit}`;

function createNumberRowEntries(): ShortcutEntry[] {
  const entries: ShortcutEntry[] = COMPOSITION_DIGITS.map(([composition, short, label], index) => ({
    id: `composition-${composition}`,
    group: 'number-row',
    input: key(String(index + 1)),
    label,
    views: ALL,
    digit: { bank: 'plain', column: index + 1, short },
    triggers: [{ code: digitCode(index + 1) }, { code: `Numpad${index + 1}` }],
    run: ({ view }) => applyComposition(view, composition),
  }));

  entries.push({
    id: 'toggle-refractory',
    group: 'number-row',
    input: key('5'),
    label: 'Toggle Refractory layer',
    views: ALL,
    digit: { bank: 'plain', column: 5, short: 'Refractory' },
    triggers: [{ code: digitCode(5) }, { code: 'Numpad5' }],
    run: ({ view }) => (view === '3d' ? volume() : flat()).toggleVisualLayer('refractory'),
  });

  FLAT_NEIGHBORHOOD_DIGITS.forEach(([neighborhood, short, label], index) => entries.push({
    id: `neighborhood-${neighborhood}`,
    group: 'number-row',
    input: createKeyCombo('Shift', String(index + 1)),
    label,
    views: FLAT_FAMILY,
    digit: { bank: 'shift', column: index + 1, short },
    triggers: [{ code: digitCode(index + 1), shift: true }],
    run: () => flat().applyRuleNeighborhoodPreset(neighborhood),
  }));

  VOLUME_NEIGHBORHOOD_DIGITS.forEach(([neighborhood, short, label], index) => entries.push({
    id: `volume-neighborhood-${neighborhood}`,
    group: 'number-row',
    input: createKeyCombo('Shift', String(index + 1)),
    label,
    views: ['3d'],
    digit: { bank: 'shift', column: index + 1, short },
    triggers: [{ code: digitCode(index + 1), shift: true }],
    run: () => volume().setNeighborhoodId(neighborhood),
  }));

  // Top-row digits only: Windows uses Alt + numpad digits to type characters.
  BRUSH_DIGITS.forEach(([shape, short, label], index) => entries.push({
    id: `brush-${shape}`,
    group: 'number-row',
    input: createKeyCombo('Alt', String(index + 1)),
    label,
    views: FLAT,
    digit: { bank: 'alt', column: index + 1, short },
    triggers: [{ code: digitCode(index + 1), alt: true }],
    run: () => selectBrushShape(shape),
  }));

  return entries;
}

export const INSTRUMENT_SHORTCUTS: readonly ShortcutEntry[] = [
  // Playback
  {
    id: 'play',
    group: 'playback',
    input: key('Space'),
    label: 'Play / pause',
    views: ALL,
    triggers: [{ code: 'Space' }],
    run: ({ view }) => (view === '3d' ? volume() : flat()).togglePlaying(),
  },
  {
    id: 'step',
    group: 'playback',
    input: key('.'),
    label: 'Step once while paused',
    views: ALL,
    triggers: [{ code: 'Period' }],
    run: ({ view }) => {
      const state = view === '3d' ? volume() : flat();
      if (state.isPlaying) return false;
      state.stepOnce();
    },
  },
  {
    id: 'burst',
    group: 'playback',
    input: createKeyCombo('Shift', '.'),
    label: 'Burst',
    views: ALL,
    variant: true,
    triggers: [{ code: 'Period', shift: true }],
    run: ({ view }) => (view === '3d' ? volume() : flat()).burst(),
  },
  {
    id: 'speed',
    group: 'playback',
    input: keys('[', ']'),
    label: 'Speed down, up',
    views: ALL,
    triggers: [{ code: 'BracketLeft' }, { code: 'BracketRight' }],
    run: ({ view, event }) => changeSpeed(view, event, 1),
  },
  {
    id: 'speed-coarse',
    group: 'playback',
    input: createControlCombo(key('Shift'), keys('[', ']')),
    label: 'Speed in steps of 5',
    views: ALL,
    variant: true,
    triggers: [
      { code: 'BracketLeft', shift: true },
      { code: 'BracketRight', shift: true },
    ],
    run: ({ view, event }) => changeSpeed(view, event, 5),
  },
  {
    id: 'speed-wheel',
    group: 'playback',
    input: createControlCombo(key('Shift'), wheel),
    label: 'Speed down, up',
    views: FLAT,
  },

  // Generate: Q/W/E follow the toolbar's Rule, Seed, Visual order; R rolls all.
  {
    id: 'reroll-rule',
    group: 'generate',
    input: key('Q'),
    label: 'Reroll rule',
    views: ALL,
    triggers: [{ code: 'KeyQ' }],
    run: ({ view }) => randomizer(view).randomizeRuleSection(),
  },
  {
    id: 'reroll-rule-keep-neighborhood',
    group: 'generate',
    input: createKeyCombo('Shift', 'Q'),
    label: 'Reroll rule, keep neighbourhood',
    views: ALL,
    variant: true,
    triggers: [{ code: 'KeyQ', shift: true }],
    run: ({ view }) => randomizer(view).randomizeRuleForCurrentNeighborhood(),
  },
  {
    id: 'reroll-seed',
    group: 'generate',
    input: key('W'),
    label: 'Reroll seed',
    views: ALL,
    triggers: [{ code: 'KeyW' }],
    run: ({ view }) => randomizer(view).randomizeSeedSection(),
  },
  {
    id: 'reroll-visuals',
    group: 'generate',
    input: key('E'),
    label: 'Reroll visuals',
    views: ALL,
    triggers: [{ code: 'KeyE' }],
    run: ({ view }) => randomizer(view).randomizeVisualSection(),
  },
  {
    id: 'randomize',
    group: 'generate',
    input: key('R'),
    label: 'Randomize unlocked',
    views: ALL,
    triggers: [{ key: 'r' }],
    run: ({ view }) => randomizer(view).randomizeInstrument(),
  },
  {
    id: 'randomize-all',
    group: 'generate',
    input: createKeyCombo('Shift', 'R'),
    label: 'Randomize, ignoring locks',
    views: ALL,
    variant: true,
    triggers: [{ key: 'r', shift: true }],
    run: ({ view }) => randomizer(view).randomizeAllInstrument(),
  },
  {
    id: 'reseed',
    group: 'generate',
    input: key('T'),
    label: 'Re-seed (fresh noise, or re-apply)',
    views: ALL,
    triggers: [{ key: 't' }],
    run: ({ view }) => reseed(view),
  },
  {
    id: 'clear',
    group: 'generate',
    input: key('C'),
    label: 'Clear',
    views: ALL,
    triggers: [{ key: 'c' }],
    run: ({ view }) => (view === '3d' ? volume().clearVolume() : flat().clearCanvas()),
  },

  ...createNumberRowEntries(),

  // Tools: keys select a tool rather than toggling it.
  {
    id: 'tool-hand',
    group: 'tools',
    input: key('H'),
    label: 'Hand (pan when zoomed in)',
    views: FLAT,
    triggers: [{ key: 'h' }],
    run: () => flat().setActiveCanvasTool('none'),
  },
  {
    id: 'tool-brush',
    group: 'tools',
    input: key('B'),
    label: 'Brush',
    views: FLAT,
    triggers: [{ key: 'b' }],
    run: () => flat().setActiveCanvasTool('brush'),
  },
  {
    id: 'tool-selection',
    group: 'tools',
    input: key('S'),
    label: 'Selection',
    views: FLAT,
    triggers: [{ key: 's' }],
    run: () => flat().setActiveCanvasTool('selection'),
  },
  {
    id: 'tool-escape',
    group: 'tools',
    input: key('Esc'),
    label: 'Clear selection, then back to Hand',
    views: FLAT,
    bubble: true,
    triggers: [{ key: 'escape' }],
    run: () => {
      const state = flat();
      if (state.activeCanvasTool === 'none' || state.displayMode !== 'flat') return false;
      // The canvas clears a selection first; the next Esc returns to Hand.
      if (state.activeCanvasTool === 'selection' && useGridSelectionStore.getState().bounds) {
        return false;
      }
      state.setActiveCanvasTool('none');
    },
  },
  { id: 'brush-paint', group: 'tools', section: 'Brush', input: leftButton, label: 'Paint', views: FLAT },
  { id: 'brush-erase', group: 'tools', section: 'Brush', input: rightButton, label: 'Erase', views: FLAT },
  { id: 'brush-size', group: 'tools', section: 'Brush', input: wheel, label: 'Brush size', views: FLAT },
  {
    id: 'selection-drag',
    group: 'tools',
    section: 'Selection',
    input: leftButton,
    label: 'Drag to select; inside to move; corner handle to resize',
    views: FLAT,
  },
  {
    id: 'selection-menu',
    group: 'tools',
    section: 'Selection',
    input: rightButton,
    label: 'Selection actions',
    views: FLAT,
  },
  {
    id: 'invert',
    group: 'tools',
    section: 'Cells',
    input: key('I'),
    label: 'Invert cells',
    views: FLAT_FAMILY,
    triggers: [{ key: 'i' }],
    run: () => flat().invertCanvas(),
  },
  {
    id: 'flip-horizontal',
    group: 'tools',
    section: 'Cells',
    input: key('X'),
    label: 'Flip horizontally',
    views: FLAT_FAMILY,
    triggers: [{ key: 'x' }],
    run: () => flat().transformCanvas('flip-x'),
  },
  {
    id: 'flip-vertical',
    group: 'tools',
    section: 'Cells',
    input: createKeyCombo('Shift', 'X'),
    label: 'Flip vertically',
    views: FLAT_FAMILY,
    variant: true,
    triggers: [{ key: 'x', shift: true }],
    run: () => flat().transformCanvas('flip-y'),
  },

  // View
  {
    id: 'reset-view',
    group: 'view',
    input: key('F'),
    label: 'Frame / reset view',
    views: ALL,
    triggers: [{ key: 'f' }],
    run: ({ view }) => {
      if (view === '3d') {
        volume().resetCamera();
        return;
      }
      const state = flat();
      if (view === '2d') state.setViewportZoom(1);
      else if (state.seedDesignerPreviewActive) return false;
      else state.resetSceneCamera();
    },
  },
  {
    id: 'toggle-spatial',
    group: 'view',
    input: key('V'),
    label: 'Switch Flat / 2.5D',
    views: FLAT_FAMILY,
    triggers: [{ key: 'v' }],
    run: ({ view }) => {
      if (flat().seedDesignerPreviewActive) return false;
      setInstrumentViewMode(view === '2d' ? '2.5d' : '2d');
    },
  },
  { id: 'flat-zoom', group: 'view', input: wheel, label: 'Zoom (brush off)', views: FLAT },
  { id: 'flat-pan', group: 'view', input: middleButton, label: 'Pan zoomed view', views: FLAT },
  { id: 'orbit-rotate', group: 'view', input: leftButton, label: 'Rotate around target', views: SPATIAL },
  { id: 'orbit-pan', group: 'view', input: middleButton, label: 'Pan', views: SPATIAL },
  { id: 'orbit-zoom', group: 'view', input: wheel, label: 'Zoom', views: SPATIAL },
  {
    id: 'fly-look',
    group: 'view',
    section: 'Flying',
    input: { ...rightButton, label: 'Hold RMB' },
    label: 'Fly with mouse look',
    views: SPATIAL,
  },
  { id: 'fly-move', group: 'view', section: 'Flying', input: key('WASD'), label: 'Forward, left, back, right', views: SPATIAL },
  { id: 'fly-vertical', group: 'view', section: 'Flying', input: keys('Q', 'E'), label: 'Down, up', views: SPATIAL },
  { id: 'fly-boost', group: 'view', section: 'Flying', input: key('Shift'), label: 'Move faster', views: SPATIAL },
  { id: 'fly-speed', group: 'view', section: 'Flying', input: wheel, label: 'Change fly speed', views: SPATIAL },

  // Session: Ctrl/Cmd for history and files, following OS habits.
  {
    id: 'history-back',
    group: 'session',
    input: createKeyCombo('Ctrl', 'Z'),
    label: 'Back in history',
    views: ALL,
    triggers: [{ key: 'z', ctrl: true }],
    run: () => void useSnapshotStore.getState().applyPreviousSnapshot(),
  },
  {
    id: 'history-forward',
    group: 'session',
    input: createKeyCombo('Ctrl', 'Shift', 'Z'),
    label: 'Forward in history',
    views: ALL,
    variant: true,
    triggers: [{ key: 'z', ctrl: true, shift: true }, { key: 'y', ctrl: true }],
    run: () => void useSnapshotStore.getState().applyNextSnapshot(),
  },
  {
    id: 'save-snapshot',
    group: 'session',
    input: createKeyCombo('Ctrl', 'S'),
    label: 'Save snapshot',
    views: ALL,
    triggers: [{ key: 's', ctrl: true }],
    run: () => useUiStore.getState().requestSnapshotSave(),
  },
  {
    id: 'save-image',
    group: 'session',
    input: createKeyCombo('Ctrl', 'Shift', 'S'),
    label: 'Save image',
    views: ALL,
    variant: true,
    triggers: [{ key: 's', ctrl: true, shift: true }],
    run: () => void useCanvasExportStore.getState().saveImage(),
  },
  // Copy and paste use the native clipboard events: see useInstrumentShortcuts.
  {
    id: 'copy-configuration',
    group: 'session',
    input: createKeyCombo('Ctrl', 'C'),
    label: 'Copy configuration',
    views: ALL,
  },
  {
    id: 'paste-configuration',
    group: 'session',
    input: createKeyCombo('Ctrl', 'V'),
    label: 'Paste configuration',
    views: ALL,
  },
  {
    id: 'record',
    group: 'session',
    input: createKeyCombo('Alt', 'R'),
    label: 'Start / stop recording',
    views: ALL,
    triggers: [{ code: 'KeyR', alt: true }],
    run: () => useCanvasExportStore.getState().toggleRecording(),
  },

  // Panel and app
  {
    id: 'toggle-panel',
    group: 'panel',
    input: key('Tab'),
    label: 'Show / hide panel',
    views: ALL,
    triggers: [{ key: 'tab' }],
    run: ({ event }) => {
      if (useUiStore.getState().controlPanelMode === 'docked' || isFocusNavigationTarget(event.target)) {
        return false;
      }
      useUiStore.getState().requestPanelCommand('toggle');
    },
  },
  {
    id: 'open-shortcuts',
    group: 'panel',
    input: key('?'),
    label: 'Shortcuts',
    views: ALL,
    triggers: [{ key: '?', shift: 'any' }],
    run: () => useUiStore.getState().requestPanelCommand('shortcuts'),
  },
  // The console owns its key so it can also close from its own input.
  { id: 'console', group: 'panel', input: key('`'), label: 'Console', views: ALL },
];

function matchesTrigger(event: KeyboardEvent, trigger: ShortcutTrigger) {
  if (Boolean(trigger.ctrl) !== (event.ctrlKey || event.metaKey)) return false;
  if (Boolean(trigger.alt) !== event.altKey) return false;
  if (trigger.shift !== 'any' && Boolean(trigger.shift) !== event.shiftKey) return false;
  return 'code' in trigger
    ? event.code === trigger.code
    : event.key.toLowerCase() === trigger.key;
}

/** The runnable entry for this key press in this view and phase, if any. */
export function findShortcut(
  event: KeyboardEvent,
  view: ShortcutView,
  bubble: boolean,
) {
  return INSTRUMENT_SHORTCUTS.find((entry) => (
    entry.run
    && Boolean(entry.bubble) === bubble
    && entry.views.includes(view)
    && entry.triggers?.some((trigger) => matchesTrigger(event, trigger))
  ));
}

/** Plain-text key label for hints such as "Alt+R". */
export function getShortcutText(id: string) {
  const entry = INSTRUMENT_SHORTCUTS.find((candidate) => candidate.id === id);
  return entry ? getControlDisplayLabel(entry.input, '+') : '';
}

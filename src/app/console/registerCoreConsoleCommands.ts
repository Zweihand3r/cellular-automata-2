import type { DisplayMode } from '../../constants/displayModes';
import type { VisualOutputMode } from '../../constants/visualOutputModes';
import {
  useColorPickerStore,
  type ColorSwatchQueue,
} from '../../state/useColorPickerStore';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  applyInstrumentSnapshot,
  captureInstrumentSnapshot,
} from '../../state/snapshots/snapshotApplication';
import {
  parseInstrumentSnapshotJson,
} from '../../state/snapshots/snapshotCodec';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import {
  getCaConsoleCommands,
  registerCaConsoleCommand,
  type CaConsoleCommand,
} from './caConsoleRegistry';
import {
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../constants/visualEffects';
import { selectLivingCellColorsVisible } from '../../state/instrument/selectors';

export function registerCoreConsoleCommands() {
  const unregisterCommands = createCoreConsoleCommands().map((command) =>
    registerCaConsoleCommand(command),
  );

  return () => {
    unregisterCommands.forEach((unregisterCommand) => unregisterCommand());
  };
}

function createCoreConsoleCommands(): CaConsoleCommand[] {
  return [
    {
      id: 'help',
      aliases: ['?'],
      category: 'generic',
      description: 'Show available console commands.',
      usage: 'help [filter]',
      execute: (context, args) => {
        const query = args.join(' ').toLowerCase();
        const commands = getCaConsoleCommands().filter((command) => {
          if (query.length === 0) {
            return true;
          }

          return [
            command.id,
            command.description,
            command.category,
            command.usage,
            ...(command.aliases ?? []),
          ].some((value) => value !== undefined && value.toLowerCase().includes(query));
        });

        context.log('Available commands', {
          commands: commands.map((command) => ({
            id: command.id,
            aliases: command.aliases ?? [],
            usage: command.usage ?? command.id,
            description: command.description,
          })),
        });
      },
    },
    {
      id: 'clear',
      aliases: ['cls'],
      category: 'generic',
      description: 'Clear all console logs.',
      execute: (context) => {
        context.clearLogs();
        context.log('Logs cleared');
      },
    },
    {
      id: 'history',
      category: 'generic',
      description: 'Show recent console commands.',
      execute: (context) => {
        context.log('Command history', {
          commands: context.getHistory(),
        });
      },
    },
    {
      id: 'swatches.clear',
      category: 'visual',
      description: 'Clear recent and saved color-picker swatches.',
      usage: 'swatches.clear [recent|saved|all]',
      execute: (context, args) => {
        if (args.length > 1) {
          throw new Error('Swatch queue must be recent, saved, or all.');
        }

        const queue = args[0]?.toLowerCase() ?? 'all';

        if (!isColorSwatchQueue(queue)) {
          throw new Error('Swatch queue must be recent, saved, or all.');
        }

        const state = useColorPickerStore.getState();
        const recentRemoved = queue === 'recent' || queue === 'all'
          ? state.recentColors.length
          : 0;
        const savedRemoved = queue === 'saved' || queue === 'all'
          ? state.savedColors.length
          : 0;

        state.clearSwatches(queue);
        context.log('Color swatches cleared', {
          queue,
          recentRemoved,
          savedRemoved,
        });
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          [
            { value: 'recent', detail: 'clear recent color swatches' },
            { value: 'saved', detail: 'clear saved color swatches' },
            { value: 'all', detail: 'clear all color swatches' },
          ],
          args,
        );
      },
    },
    {
      id: 'snapshot',
      category: 'snapshot',
      description: 'Print the current typed instrument snapshot JSON.',
      usage: 'snapshot',
      execute: (context) => {
        const instrumentMode = useInstrumentModeStore.getState().instrumentMode;
        const snapshot = captureInstrumentSnapshot(instrumentMode);

        context.log(
          'Current snapshot',
          snapshot as unknown as Record<string, unknown>,
        );
      },
    },
    {
      id: 'snapshot.set',
      category: 'snapshot',
      description: 'Apply a complete or partial current-version instrument snapshot JSON object.',
      usage: 'snapshot.set <json>',
      historyMode: 'session',
      inputMode: 'raw',
      execute: async (context, _args, meta) => {
        const rawSnapshot = meta?.rawArgs.trim() ?? '';

        if (rawSnapshot.length === 0) {
          throw new Error('Snapshot JSON is required.');
        }

        const snapshot = parseInstrumentSnapshotJson(rawSnapshot);
        const applySnapshotGrid = useSnapshotStore.getState().applySnapshotGrid;

        if (!(await applyInstrumentSnapshot(snapshot, {
          applyGrid: applySnapshotGrid,
        }))) {
          return;
        }

        useSnapshotStore.setState({ activeSnapshotId: null });
        context.log('Snapshot applied', {
          type: snapshot.type,
          version: snapshot.version,
        });
      },
    },
    {
      id: 'brush.size',
      category: 'brush',
      description: 'Override brush size from the console. UI size edits clear the override.',
      usage: 'brush.size [cells|reset]',
      execute: (context, args) => {
        const [rawSize] = args;
        const state = useInstrumentStore.getState();

        if (rawSize === undefined) {
          context.log('Current brush size', {
            brushSize: state.brushSize,
            brushSizeOverride: state.brushSizeOverride,
            effectiveBrushSize: state.brushSizeOverride ?? state.brushSize,
          });
          return;
        }

        if (rawSize.toLowerCase() === 'reset') {
          state.setBrushSizeOverride(null);
          context.log('Brush size override cleared', {
            brushSize: useInstrumentStore.getState().brushSize,
          });
          return;
        }

        const brushSizeOverride = parsePositiveInteger(rawSize);

        if (brushSizeOverride === null) {
          throw new Error('Brush size must be a positive whole number or reset.');
        }

        state.setBrushSizeOverride(brushSizeOverride);
        context.log('Brush size override updated', {
          brushSize: useInstrumentStore.getState().brushSize,
          brushSizeOverride: useInstrumentStore.getState().brushSizeOverride,
        });
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          [{ value: 'reset', detail: 'clear brush size override' }],
          args,
        );
      },
    },
    {
      id: 'view.mode',
      category: 'view',
      description: 'Set or inspect the display mode.',
      usage: 'view.mode [flat|spatial|toggle]',
      execute: (context, args) => {
        const [rawMode] = args;
        const state = useInstrumentStore.getState();

        if (rawMode === undefined) {
          context.log('Current display mode', createDisplayModePayload());
          return;
        }

        const nextDisplayMode = getNextDisplayMode(rawMode, state.displayMode);

        if (nextDisplayMode === null) {
          throw new Error('Display mode must be flat, spatial, or toggle.');
        }

        state.setDisplayMode(nextDisplayMode);
        context.log('Display mode updated', createDisplayModePayload());
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          ['flat', 'spatial', 'toggle'].map((value) => ({
            value,
            detail: `set display mode ${value}`,
          })),
          args,
        );
      },
    },
    {
      id: 'view.form',
      category: 'view',
      description: 'Set or inspect the remembered 2.5D form.',
      usage: 'view.form [plane|planet]',
      execute: (context, args) => {
        const form = args[0]?.toLowerCase();
        if (form !== undefined) {
          if (form !== 'plane' && form !== 'planet') throw new Error('Scene form must be plane or planet.');
          useInstrumentStore.getState().setSceneForm(form);
        }
        context.log('Scene form', createDisplayModePayload());
      },
      complete: (_context, args) => createSingleArgumentSuggestions(
        ['plane', 'planet'].map((value) => ({ value, detail: `set scene form ${value}` })), args,
      ),
    },
    {
      id: 'visual.output',
      category: 'visual',
      description: 'Set or inspect the 2D visual output source.',
      usage: 'visual.output [composed|texture|toggle]',
      execute: (context, args) => {
        if (useInstrumentModeStore.getState().instrumentMode !== '2d') {
          throw new Error('Texture output is available only for the 2D instrument.');
        }

        if (args.length > 1) {
          throw new Error('Visual output must be composed, texture, or toggle.');
        }

        const [rawMode] = args;
        const state = useInstrumentStore.getState();

        if (rawMode === undefined) {
          context.log('Current visual output', createVisualOutputPayload());
          return;
        }

        const nextOutputMode = getNextVisualOutputMode(
          rawMode,
          state.visualOutputMode,
        );

        if (nextOutputMode === null) {
          throw new Error('Visual output must be composed, texture, or toggle.');
        }

        state.setVisualOutputMode(nextOutputMode);
        context.log('Visual output updated', createVisualOutputPayload());
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          ['composed', 'texture', 'toggle'].map((value) => ({
            value,
            detail: `set visual output ${value}`,
          })),
          args,
        );
      },
    },
    {
      id: 'visual.glow',
      category: 'visual',
      description: 'Enable, disable, or inspect Glow.',
      usage: 'visual.glow [on|off|toggle]',
      execute: (context, args) => {
        const [rawMode] = args;
        const state = useInstrumentStore.getState();

        if (rawMode === undefined) {
          logGlowStatus(context);
          return;
        }

        const normalizedMode = rawMode.toLowerCase();

        if (normalizedMode === 'on') {
          state.setGlowEnabled(true);
          context.log('Glow enabled', createGlowStatusPayload());
          return;
        }

        if (normalizedMode === 'off') {
          state.setGlowEnabled(false);
          context.log('Glow disabled', createGlowStatusPayload());
          return;
        }

        if (normalizedMode === 'toggle') {
          state.setGlowEnabled(!state.glowEnabled);
          context.log('Glow toggled', createGlowStatusPayload());
          return;
        }

        throw new Error('Glow mode must be on, off, or toggle.');
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          ['on', 'off', 'toggle'].map((value) => ({
            value,
            detail: `set Glow ${value}`,
          })),
          args,
        );
      },
    },
    {
      id: 'visual.glow.radius',
      category: 'visual',
      description: 'Set or inspect the Glow radius.',
      usage: 'visual.glow.radius [cells]',
      execute: (context, args) => {
        const [rawRadius] = args;
        const state = useInstrumentStore.getState();

        if (rawRadius === undefined) {
          context.log('Current Glow radius', createGlowStatusPayload());
          return;
        }

        const radius = parsePositiveInteger(rawRadius);

        if (
          radius === null
          || radius < MIN_GLOW_RADIUS
          || radius > MAX_GLOW_RADIUS
        ) {
          throw new Error(
            `Glow radius must be a whole number from ${MIN_GLOW_RADIUS} to ${MAX_GLOW_RADIUS}.`,
          );
        }

        state.setGlowRadius(radius);
        context.log('Glow radius updated', createGlowStatusPayload());
      },
    },
  ];
}

function isColorSwatchQueue(value: string): value is ColorSwatchQueue {
  return value === 'recent' || value === 'saved' || value === 'all';
}

function getNextDisplayMode(rawMode: string, currentDisplayMode: DisplayMode) {
  const normalizedMode = rawMode.toLowerCase();

  if (normalizedMode === 'flat' || normalizedMode === 'spatial') {
    return normalizedMode;
  }

  if (normalizedMode === 'toggle') {
    return currentDisplayMode === 'spatial' ? 'flat' : 'spatial';
  }

  return null;
}

function createDisplayModePayload() {
  return {
    displayMode: useInstrumentStore.getState().displayMode,
    sceneForm: useInstrumentStore.getState().sceneForm,
  };
}

function getNextVisualOutputMode(
  rawMode: string,
  currentMode: VisualOutputMode,
): VisualOutputMode | null {
  const normalizedMode = rawMode.toLowerCase();

  if (normalizedMode === 'composed') {
    return 'composed';
  }

  if (normalizedMode === 'texture') {
    return 'state-texture';
  }

  if (normalizedMode === 'toggle') {
    return currentMode === 'composed' ? 'state-texture' : 'composed';
  }

  return null;
}

function createVisualOutputPayload() {
  const outputMode = useInstrumentStore.getState().visualOutputMode;

  return {
    output: outputMode === 'state-texture' ? 'texture' : outputMode,
  };
}

function logGlowStatus(context: Parameters<CaConsoleCommand['execute']>[0]) {
  context.log('Glow status', createGlowStatusPayload());
}

function createGlowStatusPayload() {
  const state = useInstrumentStore.getState();
  return {
    enabled: state.glowEnabled,
    effective: state.glowEnabled && selectLivingCellColorsVisible(state),
    radius: state.glowRadius,
    source: state.visualLayers.age
      ? 'age'
      : state.monoColorEnabled
        ? 'alive'
        : 'none',
  };
}

function parsePositiveInteger(value: string) {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return parsedValue;
}

function createSingleArgumentSuggestions(
  suggestions: Array<{ value: string; detail: string }>,
  args: string[],
) {
  if (args.length > 1) {
    return [];
  }

  const partial = args[0]?.toLowerCase() ?? '';

  return suggestions.filter((suggestion) =>
    suggestion.value.toLowerCase().startsWith(partial),
  );
}

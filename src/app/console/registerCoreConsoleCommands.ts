import type { DisplayMode } from '../../constants/displayModes';
import {
  useColorPickerStore,
  type ColorSwatchQueue,
} from '../../state/useColorPickerStore';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  createInstrumentSnapshot,
  createInstrumentSnapshotPatch,
} from '../../state/snapshots/instrumentSnapshot';
import { createSnapshotFromPartial } from '../../state/snapshots/defaultSnapshot';
import type { PartialInstrumentSnapshot } from '../../state/snapshots/snapshotTypes';
import {
  getCaConsoleCommands,
  registerCaConsoleCommand,
  type CaConsoleCommand,
} from './caConsoleRegistry';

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
      description: 'Print the current full instrument snapshot JSON.',
      usage: 'snapshot',
      execute: (context) => {
        const snapshot = createInstrumentSnapshot(useInstrumentStore.getState());

        context.log(
          'Current snapshot',
          snapshot as unknown as Record<string, unknown>,
        );
      },
    },
    {
      id: 'snapshot.set',
      category: 'snapshot',
      description: 'Apply a full or partial instrument snapshot JSON object.',
      usage: 'snapshot.set <json>',
      historyMode: 'session',
      inputMode: 'raw',
      execute: (context, _args, meta) => {
        const rawSnapshot = meta?.rawArgs.trim() ?? '';

        if (rawSnapshot.length === 0) {
          throw new Error('Snapshot JSON is required.');
        }

        const snapshot = createSnapshotFromPartial(parseSnapshotJson(rawSnapshot));
        const applySnapshotGrid = useSnapshotStore.getState().applySnapshotGrid;

        useInstrumentStore.setState((state) => ({
          ...createInstrumentSnapshotPatch(snapshot, state.seedApplyToken, {
            applyGrid: applySnapshotGrid,
            gridMetrics: state.gridMetrics,
          }),
        }));
        useSnapshotStore.setState({ activeSnapshotId: null });
        context.log('Snapshot applied', { version: snapshot.version });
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
      usage: 'view.mode [flat|planet|toggle]',
      execute: (context, args) => {
        const [rawMode] = args;
        const state = useInstrumentStore.getState();

        if (rawMode === undefined) {
          context.log('Current display mode', createDisplayModePayload());
          return;
        }

        const nextDisplayMode = getNextDisplayMode(rawMode, state.displayMode);

        if (nextDisplayMode === null) {
          throw new Error('Display mode must be flat, planet, or toggle.');
        }

        state.setDisplayMode(nextDisplayMode);
        context.log('Display mode updated', createDisplayModePayload());
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          ['flat', 'planet', 'toggle'].map((value) => ({
            value,
            detail: `set display mode ${value}`,
          })),
          args,
        );
      },
    },
    {
      id: 'visual.glow',
      category: 'visual',
      description: 'Enable, disable, or inspect the hidden experimental glow pass.',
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
          state.setExperimentalGlowEnabled(true);
          context.log('Experimental glow enabled', createGlowStatusPayload());
          return;
        }

        if (normalizedMode === 'off') {
          state.setExperimentalGlowEnabled(false);
          context.log('Experimental glow disabled', createGlowStatusPayload());
          return;
        }

        if (normalizedMode === 'toggle') {
          state.setExperimentalGlowEnabled(!state.experimentalGlowEnabled);
          context.log('Experimental glow toggled', createGlowStatusPayload());
          return;
        }

        throw new Error('Glow mode must be on, off, or toggle.');
      },
      complete: (_context, args) => {
        return createSingleArgumentSuggestions(
          ['on', 'off', 'toggle'].map((value) => ({
            value,
            detail: `set experimental glow ${value}`,
          })),
          args,
        );
      },
    },
    {
      id: 'visual.glow.radius',
      category: 'visual',
      description: 'Set or inspect the hidden experimental glow radius.',
      usage: 'visual.glow.radius [cells]',
      execute: (context, args) => {
        const [rawRadius] = args;
        const state = useInstrumentStore.getState();

        if (rawRadius === undefined) {
          context.log('Current experimental glow radius', createGlowStatusPayload());
          return;
        }

        const radius = parsePositiveInteger(rawRadius);

        if (radius === null) {
          throw new Error('Glow radius must be a positive whole number.');
        }

        state.setExperimentalGlowRadius(radius);
        context.log('Experimental glow radius updated', createGlowStatusPayload());
      },
    },
  ];
}

function parseSnapshotJson(value: string): PartialInstrumentSnapshot {
  let parsedValue: unknown;

  try {
    parsedValue = JSON.parse(value);
  } catch {
    throw new Error('Snapshot JSON could not be parsed.');
  }

  if (!isRecord(parsedValue)) {
    throw new Error('Snapshot must be a JSON object.');
  }

  if ('state' in parsedValue && !isRecord(parsedValue.state)) {
    throw new Error('Snapshot state must be an object when provided.');
  }

  return parsedValue as PartialInstrumentSnapshot;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isColorSwatchQueue(value: string): value is ColorSwatchQueue {
  return value === 'recent' || value === 'saved' || value === 'all';
}

function getNextDisplayMode(rawMode: string, currentDisplayMode: DisplayMode) {
  const normalizedMode = rawMode.toLowerCase();

  if (normalizedMode === 'flat' || normalizedMode === 'planet') {
    return normalizedMode;
  }

  if (normalizedMode === 'toggle') {
    return currentDisplayMode === 'planet' ? 'flat' : 'planet';
  }

  return null;
}

function createDisplayModePayload() {
  return {
    displayMode: useInstrumentStore.getState().displayMode,
  };
}

function logGlowStatus(context: Parameters<CaConsoleCommand['execute']>[0]) {
  context.log('Experimental glow status', createGlowStatusPayload());
}

function createGlowStatusPayload() {
  const state = useInstrumentStore.getState();
  const inactiveReason = state.experimentalGlowEnabled && state.shadingMode === 'decay'
    ? 'Glow is inactive for decay shading.'
    : null;

  return {
    enabled: state.experimentalGlowEnabled,
    effective: state.experimentalGlowEnabled && inactiveReason === null,
    radius: state.experimentalGlowRadius,
    overridesTrails: state.experimentalGlowEnabled && inactiveReason === null,
    inactiveReason,
    shadingMode: state.shadingMode,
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

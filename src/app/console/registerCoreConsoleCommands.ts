import { useInstrumentStore } from '../../state/useInstrumentStore';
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
        const partial = args[args.length - 1]?.toLowerCase() ?? '';

        return 'reset'.startsWith(partial)
          ? [{ value: 'reset', detail: 'clear brush size override' }]
          : [];
      },
    },
  ];
}

function parsePositiveInteger(value: string) {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return parsedValue;
}

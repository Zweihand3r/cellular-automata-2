import type { CaConsoleHistoryMode } from '../../state/useCaConsoleStore';

export type CaConsoleSuggestion = {
  value: string;
  label?: string;
  detail?: string;
};

export type CaConsoleCommandContext = {
  log: (
    label: string,
    payload?: Record<string, unknown>,
    channel?: string,
  ) => void;
  clearLogs: () => void;
  getHistory: () => string[];
};

export type CaConsoleCommandMeta = {
  input: string;
  commandName: string;
  rawArgs: string;
};

export type CaConsoleCommand = {
  id: string;
  aliases?: string[];
  description: string;
  usage?: string;
  category?: string;
  historyMode?: CaConsoleHistoryMode;
  inputMode?: 'tokens' | 'raw';
  execute: (
    context: CaConsoleCommandContext,
    args: string[],
    meta?: CaConsoleCommandMeta,
  ) => void | Promise<void>;
  complete?: (
    context: CaConsoleCommandContext,
    args: string[],
  ) => CaConsoleSuggestion[];
};

type RegistryListener = () => void;

const commands = new Map<string, CaConsoleCommand>();
const listeners = new Set<RegistryListener>();

export function registerCaConsoleCommand(command: CaConsoleCommand) {
  commands.set(command.id, command);
  notifyListeners();

  return () => {
    if (commands.get(command.id) === command) {
      commands.delete(command.id);
      notifyListeners();
    }
  };
}

export function subscribeToCaConsoleCommands(listener: RegistryListener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getCaConsoleCommands() {
  return Array.from(commands.values()).sort((left, right) =>
    left.id.localeCompare(right.id),
  );
}

export function findCaConsoleCommand(input: string) {
  const normalizedInput = input.toLowerCase();

  return getCaConsoleCommands().find(
    (command) =>
      command.id.toLowerCase() === normalizedInput ||
      command.aliases?.some((alias) => alias.toLowerCase() === normalizedInput),
  );
}

export function createCommandNameSuggestions(partialInput: string) {
  const normalizedInput = partialInput.toLowerCase();

  return getCaConsoleCommands()
    .flatMap((command) => [
      {
        value: command.id,
        label: command.id,
        detail: command.description,
      },
      ...(command.aliases ?? []).map((alias) => ({
        value: alias,
        label: alias,
        detail: `${command.id} alias`,
      })),
    ])
    .filter((suggestion) =>
      suggestion.value.toLowerCase().startsWith(normalizedInput),
    )
    .slice(0, 8);
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

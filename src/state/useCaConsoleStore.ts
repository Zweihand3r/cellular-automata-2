import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const MAX_LOG_ENTRIES = 500;
const MAX_COMMAND_HISTORY_ENTRIES = 100;

export type CaConsoleHistoryMode = 'persist' | 'session' | 'skip';

export type CaConsoleLogEntry = {
  id: number;
  channel: string;
  label: string;
  payload: Record<string, unknown>;
  timestamp: number;
};

export type CaConsoleHistoryEntry = {
  input: string;
  persist: boolean;
};

type CaConsoleState = {
  commandHistory: CaConsoleHistoryEntry[];
  isVisible: boolean;
  logs: CaConsoleLogEntry[];
};

type CaConsoleActions = {
  addCommandHistoryEntry: (input: string, mode: CaConsoleHistoryMode) => void;
  addLog: (entry: Omit<CaConsoleLogEntry, 'id' | 'timestamp'>) => void;
  clearCommandHistory: () => void;
  clearLogs: () => void;
  setVisible: (isVisible: boolean) => void;
  toggleVisible: () => void;
};

export const useCaConsoleStore = create<CaConsoleState & CaConsoleActions>()(
  persist(
    (set) => ({
      commandHistory: [],
      isVisible: false,
      logs: [],
      addCommandHistoryEntry: (input, mode) => {
        const trimmedInput = input.trim();

        if (trimmedInput.length === 0 || mode === 'skip') {
          return;
        }

        set((state) => {
          const lastEntry = state.commandHistory[state.commandHistory.length - 1];

          if (lastEntry?.input === trimmedInput) {
            return state;
          }

          return {
            commandHistory: [
              ...state.commandHistory,
              {
                input: trimmedInput,
                persist: mode === 'persist',
              },
            ].slice(-MAX_COMMAND_HISTORY_ENTRIES),
          };
        });
      },
      addLog: (entry) => {
        set((state) => ({
          logs: [
            ...state.logs,
            {
              ...entry,
              id: Date.now() + Math.random(),
              timestamp: Date.now(),
            },
          ].slice(-MAX_LOG_ENTRIES),
        }));
      },
      clearCommandHistory: () => {
        set({ commandHistory: [] });
      },
      clearLogs: () => {
        set({ logs: [] });
      },
      setVisible: (isVisible) => {
        set({ isVisible });
      },
      toggleVisible: () => {
        set((state) => ({ isVisible: !state.isVisible }));
      },
    }),
    {
      name: 'ca2-console-history-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        commandHistory: state.commandHistory
          .filter((entry) => entry.persist)
          .slice(-MAX_COMMAND_HISTORY_ENTRIES),
      }),
      merge: (persistedState, currentState) => {
        const persistedConsoleState = persistedState as Partial<CaConsoleState> | undefined;

        return {
          ...currentState,
          commandHistory: sanitizeCommandHistory(persistedConsoleState?.commandHistory),
        };
      },
    },
  ),
);

export function logCaDebug(
  label: string,
  payload: Record<string, unknown> = {},
  channel = 'debug',
) {
  useCaConsoleStore.getState().addLog({
    channel,
    label,
    payload,
  });
}

export function formatCaConsoleEntry(
  entry: CaConsoleLogEntry,
  jsonSpacing?: number,
) {
  return `${new Date(entry.timestamp).toISOString()} [${entry.channel}] ${entry.label} ${JSON.stringify(entry.payload, null, jsonSpacing)}`;
}

function sanitizeCommandHistory(commandHistory: unknown) {
  if (!Array.isArray(commandHistory)) {
    return [];
  }

  return commandHistory
    .filter(isCaConsoleHistoryEntry)
    .slice(-MAX_COMMAND_HISTORY_ENTRIES);
}

function isCaConsoleHistoryEntry(value: unknown): value is CaConsoleHistoryEntry {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const entry = value as Partial<CaConsoleHistoryEntry>;

  return typeof entry.input === 'string' && typeof entry.persist === 'boolean';
}

import { create } from 'zustand';

const MAX_LOG_ENTRIES = 500;

export type CaConsoleLogEntry = {
  id: number;
  channel: string;
  label: string;
  payload: Record<string, unknown>;
  timestamp: number;
};

type CaConsoleState = {
  isVisible: boolean;
  logs: CaConsoleLogEntry[];
};

type CaConsoleActions = {
  addLog: (entry: Omit<CaConsoleLogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
  setVisible: (isVisible: boolean) => void;
  toggleVisible: () => void;
};

export const useCaConsoleStore = create<CaConsoleState & CaConsoleActions>((set) => ({
  isVisible: false,
  logs: [],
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
  clearLogs: () => {
    set({ logs: [] });
  },
  setVisible: (isVisible) => {
    set({ isVisible });
  },
  toggleVisible: () => {
    set((state) => ({ isVisible: !state.isVisible }));
  },
}));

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

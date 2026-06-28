import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Braces, Clipboard, Search, Trash2, X } from 'lucide-react';
import {
  createCommandNameSuggestions,
  findCaConsoleCommand,
  subscribeToCaConsoleCommands,
  type CaConsoleCommandContext,
  type CaConsoleSuggestion,
} from './console/caConsoleRegistry';
import {
  parseCaConsoleCommandName,
  parseCaConsoleCompletionInput,
  parseCaConsoleInput,
} from './console/caConsoleParser';
import { registerCoreConsoleCommands } from './console/registerCoreConsoleCommands';
import {
  formatCaConsoleEntry,
  useCaConsoleStore,
  type CaConsoleLogEntry,
  type CaConsoleHistoryMode,
} from '../state/useCaConsoleStore';
import './CaConsole.css';

type HelpCommandRow = {
  aliases: string[];
  description: string;
  usage: string;
};

export function CaConsole() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [filterText, setFilterText] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [commandInput, setCommandInput] = useState('');
  const [isAutocompleteVisible, setAutocompleteVisible] = useState(false);
  const [isJsonPrettyPrinted, setJsonPrettyPrinted] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [registryVersion, setRegistryVersion] = useState(0);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const historyIndexRef = useRef<number | null>(null);
  const commandHistory = useCaConsoleStore((state) => state.commandHistory);
  const isVisible = useCaConsoleStore((state) => state.isVisible);
  const logs = useCaConsoleStore((state) => state.logs);
  const addCommandHistoryEntry = useCaConsoleStore((state) => state.addCommandHistoryEntry);
  const addLog = useCaConsoleStore((state) => state.addLog);
  const clearLogs = useCaConsoleStore((state) => state.clearLogs);
  const setVisible = useCaConsoleStore((state) => state.setVisible);
  const toggleVisible = useCaConsoleStore((state) => state.toggleVisible);

  const commandContext = useMemo<CaConsoleCommandContext>(() => ({
    log: (label, payload = {}, channel = 'console') => {
      addLog({ channel, label, payload });
    },
    clearLogs,
    getHistory: () => commandHistory.map((entry) => entry.input).slice().reverse(),
  }), [addLog, clearLogs, commandHistory]);

  const channelOptions = useMemo(() => {
    const channels = Array.from(new Set(logs.map((entry) => entry.channel))).sort();

    return ['all', ...channels];
  }, [logs]);
  const effectiveChannelFilter = channelOptions.includes(channelFilter)
    ? channelFilter
    : 'all';

  const filteredLogs = useMemo(
    () => filterLogs(logs, filterText, effectiveChannelFilter),
    [effectiveChannelFilter, filterText, logs],
  );

  const hasActiveFilter = filterText.trim().length > 0 || effectiveChannelFilter !== 'all';
  const copiedText = useMemo(
    () => filteredLogs.map((entry) =>
      formatCaConsoleEntry(entry, isJsonPrettyPrinted ? 2 : undefined),
    ).join('\n'),
    [filteredLogs, isJsonPrettyPrinted],
  );

  const suggestions = useMemo(
    () => {
      void registryVersion;

      return createSuggestions(commandInput, commandContext);
    },
    [commandContext, commandInput, registryVersion],
  );

  const visibleSuggestions = isAutocompleteVisible ? suggestions : [];
  const selectedSuggestion = visibleSuggestions[
    Math.min(selectedSuggestionIndex, Math.max(0, visibleSuggestions.length - 1))
  ] ?? visibleSuggestions[0];

  useEffect(() => registerCoreConsoleCommands(), []);

  useEffect(
    () => subscribeToCaConsoleCommands(() => {
      setRegistryVersion((version) => version + 1);
    }),
    [],
  );

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.code !== 'Backquote') {
        return;
      }

      if (isTextEntryTarget(event.target) && !isConsoleTarget(event.target)) {
        return;
      }

      event.preventDefault();

      if (isVisible && isConsoleTarget(event.target)) {
        setVisible(false);
        return;
      }

      toggleVisible();
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isVisible, setVisible, toggleVisible]);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    window.requestAnimationFrame(() => {
      commandInputRef.current?.focus();
    });
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copiedText);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 1200);
    } catch {
      setCopyState('failed');
      window.setTimeout(() => setCopyState('idle'), 1600);
    }
  };

  const executeInput = async () => {
    const trimmedInput = commandInput.trim();

    if (trimmedInput.length === 0) {
      return;
    }

    historyIndexRef.current = null;
    setCommandInput('');
    setAutocompleteVisible(false);
    addLog({
      channel: 'console',
      label: `> ${trimmedInput}`,
      payload: {},
    });

    const parsedCommandName = parseCaConsoleCommandName(trimmedInput);

    if (!parsedCommandName.ok) {
      addLog({
        channel: 'error',
        label: parsedCommandName.error,
        payload: { input: trimmedInput },
      });
      return;
    }

    const { commandName, rawArgs } = parsedCommandName;

    const command = findCaConsoleCommand(commandName);

    if (!command) {
      addCommandHistoryEntry(trimmedInput, 'persist');
      addLog({
        channel: 'error',
        label: `Unknown command "${commandName}"`,
        payload: { input: trimmedInput },
      });
      return;
    }

    addCommandHistoryEntry(
      trimmedInput,
      getCommandHistoryMode(command.inputMode, command.historyMode),
    );

    const parsedInput = command.inputMode === 'raw'
      ? null
      : parseCaConsoleInput(trimmedInput);

    if (parsedInput && !parsedInput.ok) {
      addLog({
        channel: 'error',
        label: parsedInput.error,
        payload: { input: trimmedInput },
      });
      return;
    }

    const args = parsedInput?.args ?? [];

    try {
      await command.execute(commandContext, args, {
        input: trimmedInput,
        commandName,
        rawArgs,
      });
    } catch (error) {
      addLog({
        channel: 'error',
        label: error instanceof Error ? error.message : 'Command failed',
        payload: { command: command.id, args },
      });
    }
  };

  const handleCommandKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && isAutocompleteVisible) {
      event.preventDefault();
      setAutocompleteVisible(false);
      setSelectedSuggestionIndex(0);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      void executeInput();
      return;
    }

    if (event.key === 'Tab' && selectedSuggestion) {
      event.preventDefault();
      setCommandInput(applySuggestion(commandInput, selectedSuggestion));
      setAutocompleteVisible(true);
      setSelectedSuggestionIndex(0);
      return;
    }

    if (event.key === 'ArrowDown' && visibleSuggestions.length > 0) {
      event.preventDefault();
      setSelectedSuggestionIndex((index) => (index + 1) % visibleSuggestions.length);
      return;
    }

    if (event.key === 'ArrowUp' && visibleSuggestions.length > 0) {
      event.preventDefault();
      setSelectedSuggestionIndex((index) =>
        index === 0 ? visibleSuggestions.length - 1 : index - 1,
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const nextIndex = historyIndexRef.current === null
          ? commandHistory.length - 1
          : Math.max(0, historyIndexRef.current - 1);
      const historyInput = commandHistory[nextIndex]?.input;

      if (historyInput !== undefined) {
        setCommandInput(historyInput);
        setAutocompleteVisible(false);
        setSelectedSuggestionIndex(0);
      }

      historyIndexRef.current = nextIndex;
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndexRef.current === null) {
        return;
      }

      const nextIndex = historyIndexRef.current + 1;

      if (nextIndex >= commandHistory.length) {
        setCommandInput('');
        historyIndexRef.current = null;
        setAutocompleteVisible(false);
        setSelectedSuggestionIndex(0);
        return;
      }

      setCommandInput(commandHistory[nextIndex]?.input ?? '');
      historyIndexRef.current = nextIndex;
      setAutocompleteVisible(false);
      setSelectedSuggestionIndex(0);
    }
  };

  return (
    <section className="ca-console" aria-label="CA console">
      <header className="ca-console-header">
        <div className="ca-console-title">
          <span>CA Console</span>
          <span>{formatLogCount(filteredLogs.length, logs.length, hasActiveFilter)}</span>
        </div>

        <div className="ca-console-actions">
          <label className="ca-console-filter">
            <Search size={14} strokeWidth={2.25} />
            <input
              type="search"
              value={filterText}
              aria-label="Filter logs"
              placeholder="Filter logs"
              onChange={(event) => setFilterText(event.target.value)}
            />
          </label>
          <select
            className="ca-console-channel-filter"
            value={effectiveChannelFilter}
            aria-label="Filter log channel"
            onChange={(event) => setChannelFilter(event.target.value)}
          >
            {channelOptions.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={`ca-console-action ${isJsonPrettyPrinted ? 'is-active' : ''}`}
            aria-pressed={isJsonPrettyPrinted}
            title="Pretty print JSON"
            onClick={() => setJsonPrettyPrinted((isPretty) => !isPretty)}
          >
            <Braces size={15} strokeWidth={2.25} />
            <span>JSON</span>
          </button>
          <button
            type="button"
            className="ca-console-action"
            disabled={filteredLogs.length === 0}
            title="Copy filtered logs"
            onClick={handleCopy}
          >
            <Clipboard size={15} strokeWidth={2.25} />
            <span>{copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Failed' : 'Copy'}</span>
          </button>
          <button
            type="button"
            className="ca-console-icon-action"
            disabled={logs.length === 0}
            aria-label="Clear logs"
            title="Clear logs"
            onClick={clearLogs}
          >
            <Trash2 size={15} strokeWidth={2.25} />
          </button>
          <button
            type="button"
            className="ca-console-icon-action"
            aria-label="Close CA console"
            title="Close"
            onClick={() => setVisible(false)}
          >
            <X size={16} strokeWidth={2.25} />
          </button>
        </div>
      </header>

      <div className="ca-console-log-list">
        {logs.length === 0 && (
          <div className="ca-console-empty">No logs yet</div>
        )}
        {logs.length > 0 && filteredLogs.length === 0 && (
          <div className="ca-console-empty">No logs match filter</div>
        )}
        {filteredLogs.map((entry) => (
          <div key={entry.id} className="ca-console-log-entry">
            <span className="ca-console-log-time">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>
            <span className="ca-console-log-channel">{entry.channel}</span>
            <span className="ca-console-log-label">{entry.label}</span>
            <LogPayload
              isJsonPrettyPrinted={isJsonPrettyPrinted}
              payload={entry.payload}
            />
          </div>
        ))}
      </div>

      <div className="ca-console-prompt">
        {visibleSuggestions.length > 0 && (
          <div className="ca-console-suggestions" role="listbox">
            {visibleSuggestions.map((suggestion, index) => (
              <button
                key={`${suggestion.value}-${index}`}
                type="button"
                className={index === selectedSuggestionIndex ? 'is-selected' : ''}
                onMouseDown={(event) => {
                  event.preventDefault();
                  setCommandInput(applySuggestion(commandInput, suggestion));
                  setAutocompleteVisible(true);
                  setSelectedSuggestionIndex(0);
                  commandInputRef.current?.focus();
                }}
              >
                <span>{suggestion.label ?? suggestion.value}</span>
                {suggestion.detail && <small>{suggestion.detail}</small>}
              </button>
            ))}
          </div>
        )}

        <label className="ca-console-command-line">
          <span>&gt;</span>
          <input
            ref={commandInputRef}
            type="text"
            spellCheck={false}
            value={commandInput}
            aria-label="Console command"
            placeholder="Type a command"
            onChange={(event) => {
              setCommandInput(event.target.value);
              historyIndexRef.current = null;
              setAutocompleteVisible(true);
              setSelectedSuggestionIndex(0);
            }}
            onKeyDown={handleCommandKeyDown}
          />
        </label>
      </div>
    </section>
  );
}

function getCommandHistoryMode(
  inputMode: 'tokens' | 'raw' | undefined,
  historyMode: CaConsoleHistoryMode | undefined,
): CaConsoleHistoryMode {
  if (historyMode) {
    return historyMode;
  }

  return inputMode === 'raw' ? 'session' : 'persist';
}

function LogPayload({
  isJsonPrettyPrinted,
  payload,
}: {
  isJsonPrettyPrinted: boolean;
  payload: Record<string, unknown>;
}) {
  const helpRows = getHelpCommandRows(payload);

  if (helpRows) {
    return (
      <div className="ca-console-help-table">
        <div className="ca-console-help-heading">Usage</div>
        <div className="ca-console-help-heading">Alias</div>
        <div className="ca-console-help-heading">Description</div>
        {helpRows.map((command) => (
          <div key={command.usage} className="ca-console-help-row">
            <code>{command.usage}</code>
            <span>{command.aliases.length > 0 ? command.aliases.join(', ') : '-'}</span>
            <span>{command.description}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <code className="ca-console-log-payload">
      {JSON.stringify(payload, null, isJsonPrettyPrinted ? 2 : undefined)}
    </code>
  );
}

function createSuggestions(
  commandInput: string,
  commandContext: CaConsoleCommandContext,
) {
  if (commandInput.trim().length === 0) {
    return [];
  }

  const completionInput = parseCaConsoleCompletionInput(commandInput);

  if (!completionInput.hasCommand) {
    return createCommandNameSuggestions(completionInput.partial);
  }

  const command = findCaConsoleCommand(completionInput.commandInput);

  if (!command?.complete) {
    return [];
  }

  return command.complete(commandContext, [
    ...completionInput.args,
    completionInput.partial,
  ]).slice(0, 8);
}

function applySuggestion(input: string, suggestion: CaConsoleSuggestion) {
  const completionInput = parseCaConsoleCompletionInput(input);

  if (!completionInput.hasCommand) {
    return `${suggestion.value} `;
  }

  const prefix = [
    completionInput.commandInput,
    ...completionInput.args,
  ].filter(Boolean);

  return `${[...prefix, suggestion.value].join(' ')} `;
}

function filterLogs(
  logs: CaConsoleLogEntry[],
  filterText: string,
  channelFilter: string,
) {
  const normalizedFilterText = filterText.trim().toLowerCase();

  return logs.filter((entry) => {
    if (channelFilter !== 'all' && entry.channel !== channelFilter) {
      return false;
    }

    if (normalizedFilterText.length === 0) {
      return true;
    }

    return createSearchableLogText(entry).includes(normalizedFilterText);
  });
}

function createSearchableLogText(entry: CaConsoleLogEntry) {
  return [
    new Date(entry.timestamp).toLocaleTimeString(),
    formatCaConsoleEntry(entry),
    entry.channel,
    entry.label,
    JSON.stringify(entry.payload),
  ].join(' ').toLowerCase();
}

function formatLogCount(filteredCount: number, totalCount: number, hasActiveFilter: boolean) {
  if (!hasActiveFilter) {
    return `${totalCount} logs`;
  }

  return `${filteredCount}/${totalCount} logs`;
}

function getHelpCommandRows(payload: Record<string, unknown>) {
  if (!Array.isArray(payload.commands)) {
    return null;
  }

  const commands = payload.commands.filter(isHelpCommandRow);

  if (commands.length === 0) {
    return null;
  }

  return commands;
}

function isHelpCommandRow(value: unknown): value is HelpCommandRow {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const command = value as Partial<HelpCommandRow>;

  return (
    Array.isArray(command.aliases) &&
    command.aliases.every((alias) => typeof alias === 'string') &&
    typeof command.description === 'string' &&
    typeof command.usage === 'string'
  );
}

function isTextEntryTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const textEntryTarget = target.closest('input, textarea, [contenteditable="true"]');

  if (textEntryTarget instanceof HTMLTextAreaElement) {
    return true;
  }

  if (textEntryTarget instanceof HTMLInputElement) {
    return isTextInputType(textEntryTarget.type);
  }

  return textEntryTarget !== null;
}

function isConsoleTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && target.closest('.ca-console') !== null;
}

function isTextInputType(type: string) {
  return [
    '',
    'date',
    'datetime-local',
    'email',
    'month',
    'number',
    'password',
    'search',
    'tel',
    'text',
    'time',
    'url',
    'week',
  ].includes(type);
}

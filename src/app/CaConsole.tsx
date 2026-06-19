import { useEffect, useMemo, useState } from 'react';
import { Clipboard, Trash2, X } from 'lucide-react';
import {
  formatCaConsoleEntry,
  useCaConsoleStore,
} from '../state/useCaConsoleStore';
import './CaConsole.css';

export function CaConsole() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const isVisible = useCaConsoleStore((state) => state.isVisible);
  const logs = useCaConsoleStore((state) => state.logs);
  const clearLogs = useCaConsoleStore((state) => state.clearLogs);
  const setVisible = useCaConsoleStore((state) => state.setVisible);
  const toggleVisible = useCaConsoleStore((state) => state.toggleVisible);
  const copiedText = useMemo(
    () => logs.slice().reverse().map(formatCaConsoleEntry).join('\n'),
    [logs],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.code !== 'Backquote' || isTextEntryTarget(event.target)) {
        return;
      }

      event.preventDefault();
      toggleVisible();
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [toggleVisible]);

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

  return (
    <section className="ca-console" aria-label="CA console">
      <header className="ca-console-header">
        <div className="ca-console-title">
          <span>CA Console</span>
          <span>{logs.length} logs</span>
        </div>

        <div className="ca-console-actions">
          <button
            type="button"
            className="ca-console-action"
            disabled={logs.length === 0}
            title="Copy logs"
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
        {logs.map((entry) => (
          <div key={entry.id} className="ca-console-log-entry">
            <span className="ca-console-log-time">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>
            <span className="ca-console-log-channel">{entry.channel}</span>
            <span className="ca-console-log-label">{entry.label}</span>
            <code>{JSON.stringify(entry.payload)}</code>
          </div>
        ))}
      </div>
    </section>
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

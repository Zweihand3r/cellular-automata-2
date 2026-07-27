import { useEffect, useRef, useState } from 'react';
import { ClipboardCopy, ClipboardPaste } from 'lucide-react';
import { createSnapshotFromPartial } from '../../../../state/snapshots/defaultSnapshot';
import { createInstrumentSnapshot } from '../../../../state/snapshots/instrumentSnapshot';
import type { PartialInstrumentSnapshot } from '../../../../state/snapshots/snapshotTypes';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useSnapshotStore } from '../../../../state/useSnapshotStore';
import { Button } from '../../ui/Button';
import './SnapshotClipboardActions.css';

type ClipboardStatus = {
  tone: 'success' | 'error';
  message: string;
} | null;

export function SnapshotClipboardActions() {
  const addClipboardSnapshot = useSnapshotStore((state) => state.addClipboardSnapshot);
  const [status, setStatus] = useState<ClipboardStatus>(null);
  const statusTimeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (statusTimeoutRef.current !== null) {
      window.clearTimeout(statusTimeoutRef.current);
    }
  }, []);

  const showStatus = (nextStatus: ClipboardStatus) => {
    if (statusTimeoutRef.current !== null) {
      window.clearTimeout(statusTimeoutRef.current);
    }

    setStatus(nextStatus);
    statusTimeoutRef.current = window.setTimeout(() => {
      setStatus(null);
      statusTimeoutRef.current = null;
    }, nextStatus?.tone === 'error' ? 2600 : 1600);
  };

  const copySnapshotToClipboard = async () => {
    if (!navigator.clipboard?.writeText) {
      showStatus({ tone: 'error', message: 'Clipboard unavailable.' });
      return;
    }

    try {
      const snapshot = createInstrumentSnapshot(useInstrumentStore.getState());

      await navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2));
      showStatus({ tone: 'success', message: 'Copied snapshot.' });
    } catch {
      showStatus({ tone: 'error', message: 'Copy failed.' });
    }
  };

  const applySnapshotFromClipboard = async () => {
    if (!navigator.clipboard?.readText) {
      showStatus({ tone: 'error', message: 'Clipboard unavailable.' });
      return;
    }

    try {
      const clipboardText = (await navigator.clipboard.readText()).trim();

      if (!clipboardText) {
        showStatus({ tone: 'error', message: 'Clipboard is empty.' });
        return;
      }

      const snapshot = createSnapshotFromPartial(parseSnapshotJson(clipboardText));

      addClipboardSnapshot(snapshot);
      showStatus({ tone: 'success', message: 'Applied clipboard snapshot.' });
    } catch {
      showStatus({ tone: 'error', message: 'Clipboard JSON is invalid.' });
    }
  };

  return (
    <div className="snapshot-clipboard-actions">
      <div className="snapshot-clipboard-buttons">
        <Button
          fullWidth
          icon={<ClipboardCopy size={14} strokeWidth={2.4} />}
          onClick={copySnapshotToClipboard}
        >
          Copy Snapshot
        </Button>
        <Button
          fullWidth
          icon={<ClipboardPaste size={14} strokeWidth={2.4} />}
          onClick={applySnapshotFromClipboard}
        >
          Apply Clipboard
        </Button>
      </div>
      {status && (
        <div
          aria-atomic="true"
          aria-live={status.tone === 'error' ? 'assertive' : 'polite'}
          className={`snapshot-clipboard-status is-${status.tone}`}
          role={status.tone === 'error' ? 'alert' : 'status'}
        >
          {status.message}
        </div>
      )}
    </div>
  );
}

function parseSnapshotJson(value: string): PartialInstrumentSnapshot {
  const parsedValue: unknown = JSON.parse(value);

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

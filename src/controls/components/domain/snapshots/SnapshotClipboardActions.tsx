import { ClipboardCopy, ClipboardPaste } from 'lucide-react';
import {
  applySnapshotClipboardText,
  createSnapshotClipboardText,
} from '../../../../state/snapshots/snapshotClipboard';
import {
  notify,
  notifyError,
} from '../../../../state/useNotificationStore';
import { Button } from '../../ui/Button';
import './SnapshotClipboardActions.css';

export function SnapshotClipboardActions() {
  const copySnapshotToClipboard = async () => {
    if (!navigator.clipboard?.writeText) {
      notifyError('Clipboard unavailable.');
      return;
    }

    try {
      await navigator.clipboard.writeText(createSnapshotClipboardText());
      notify('Copied snapshot.');
    } catch {
      notifyError('Copy failed.');
    }
  };

  const applySnapshotFromClipboard = async () => {
    if (!navigator.clipboard?.readText) {
      notifyError('Clipboard unavailable.');
      return;
    }

    let clipboardText: string;

    try {
      clipboardText = await navigator.clipboard.readText();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Paste failed.');
      return;
    }

    await applySnapshotClipboardText(clipboardText);
  };

  return (
    <div className="snapshot-clipboard-actions">
      <div className="snapshot-clipboard-buttons">
        <Button
          fullWidth
          icon={<ClipboardCopy size={14} strokeWidth={2.4} />}
          onClick={copySnapshotToClipboard}
        >
          Copy snapshot
        </Button>
        <Button
          fullWidth
          icon={<ClipboardPaste size={14} strokeWidth={2.4} />}
          onClick={applySnapshotFromClipboard}
        >
          Apply clipboard
        </Button>
      </div>
    </div>
  );
}

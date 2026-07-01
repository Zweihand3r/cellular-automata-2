import { useState } from 'react';
import { Save } from 'lucide-react';
import type { SaveSnapshotResult } from '../../state/useSnapshotStore';

export type SnapshotSaveFormProps = {
  onSave: (name: string) => SaveSnapshotResult;
};

export function SnapshotSaveForm({ onSave }: SnapshotSaveFormProps) {
  const [snapshotName, setSnapshotName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const trimmedName = snapshotName.trim();

  function handleSave() {
    if (!trimmedName) {
      return;
    }

    const result = onSave(trimmedName);

    if (!result.ok) {
      setError(result.reason === 'duplicate-name' ? 'Name already exists' : null);
      return;
    }

    setError(null);
    setSnapshotName('');
  }

  return (
    <div className="snapshot-save">
      <div className="snapshot-save-form">
        <input
          type="text"
          value={snapshotName}
          placeholder="Snapshot name"
          aria-label="Snapshot name"
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            setSnapshotName(event.currentTarget.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              handleSave();
            }
          }}
        />
        <button
          type="button"
          className="secondary-action snapshot-save-button"
          disabled={!trimmedName}
          onClick={handleSave}
        >
          <Save size={14} strokeWidth={2.4} />
          Save snapshot
        </button>
      </div>
      {error && <div className="snapshot-save-error">{error}</div>}
    </div>
  );
}

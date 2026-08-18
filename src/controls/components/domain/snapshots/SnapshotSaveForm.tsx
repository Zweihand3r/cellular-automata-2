import { useId, useState } from 'react';
import { Save } from 'lucide-react';
import type { SaveSnapshotResult } from '../../../../state/useSnapshotStore';
import { Button } from '../../ui/Button';
import { TextInput } from '../../ui/TextInput';
import './SnapshotSaveForm.css';

export type SnapshotSaveFormProps = {
  onSave: (name: string) => SaveSnapshotResult;
};

export function SnapshotSaveForm({ onSave }: SnapshotSaveFormProps) {
  const errorId = useId();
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
        <TextInput
          type="text"
          value={snapshotName}
          placeholder="Snapshot name"
          aria-label="Snapshot name"
          aria-describedby={error ? errorId : undefined}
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
        <Button
          className="snapshot-save-button"
          disabled={!trimmedName}
          icon={<Save size={14} strokeWidth={2.4} />}
          onClick={handleSave}
        >
          Save snapshot
        </Button>
      </div>
      {error && (
        <div id={errorId} className="snapshot-save-error">
          {error}
        </div>
      )}
    </div>
  );
}

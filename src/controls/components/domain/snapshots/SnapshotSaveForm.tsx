import { useEffect, useId, useRef, useState } from 'react';
import { Save } from 'lucide-react';
import type { SaveSnapshotResult } from '../../../../state/useSnapshotStore';
import { Button } from '../../ui/Button';
import { TextInput } from '../../ui/TextInput';
import './SnapshotSaveForm.css';

export type SnapshotSaveFormProps = {
  /** Focuses the name field once, for example after Ctrl/Cmd+S. */
  autoFocus?: boolean;
  onAutoFocus?: () => void;
  onSave: (name: string) => SaveSnapshotResult;
};

export function SnapshotSaveForm({
  autoFocus = false,
  onAutoFocus,
  onSave,
}: SnapshotSaveFormProps) {
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [snapshotName, setSnapshotName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const trimmedName = snapshotName.trim();

  useEffect(() => {
    if (!autoFocus) {
      return;
    }

    inputRef.current?.focus();
    onAutoFocus?.();
  }, [autoFocus, onAutoFocus]);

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
          ref={inputRef}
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

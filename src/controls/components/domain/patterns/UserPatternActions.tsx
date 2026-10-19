import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { PatternCatalogueDefinition, UserPatternId } from '../../../../constants/patterns/patternDefinitions';
import { isUserPatternId, MAX_PATTERN_NAME_LENGTH } from '../../../../simulation/patterns/userPattern';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { Button } from '../../ui/Button';
import { ControlPopover } from '../../ui/control-popover/ControlPopover';
import { PopoverButton } from '../../ui/PopoverButton';
import type { PopoverTriggerContentRenderProps } from '../../ui/PopoverTrigger';
import { TextInput } from '../../ui/TextInput';
import './UserPatternActions.css';

export function UserPatternActions({ definition }: { definition: PatternCatalogueDefinition }) {
  const id = definition.id;
  const inLibrary = useUserPatternStore((state) => state.entries.some((entry) => entry.id === id));
  if (!isUserPatternId(id) || !inLibrary) return null;

  return (
    <PopoverButton
      icon={<Ellipsis aria-hidden="true" size={14} strokeWidth={2.4} />}
      label={`Actions for ${definition.name}`}
      popoverClassName="user-pattern-actions-popover"
      popoverLabel={`Manage ${definition.name}`}
    >
      {({ closePopover }) => <UserPatternActionContent
        patternId={id}
        patternName={definition.name}
        closePopover={closePopover}
      />}
    </PopoverButton>
  );
}

function UserPatternActionContent({
  patternId,
  patternName,
  closePopover,
}: PopoverTriggerContentRenderProps & { patternId: UserPatternId; patternName: string }) {
  const [view, setView] = useState<'actions' | 'rename' | 'delete'>('actions');
  const [name, setName] = useState(patternName);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const activeRef = useRef(true);
  const errorId = useId();
  const busy = useUserPatternStore((state) => state.busy);
  const rename = useUserPatternStore((state) => state.rename);
  const remove = useUserPatternStore((state) => state.remove);
  const disabled = pending || busy;
  const canRename = !disabled && Boolean(name.trim());

  useEffect(() => {
    activeRef.current = true;
    return () => { activeRef.current = false; };
  }, []);

  useEffect(() => {
    if (view === 'rename') {
      nameRef.current?.focus();
      nameRef.current?.select();
    } else if (view === 'delete') {
      cancelRef.current?.focus();
    } else {
      actionsRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    }
  }, [view]);

  const handleStartRename = () => {
    setName(patternName);
    setError(null);
    setView('rename');
  };

  const handleStartDelete = () => {
    setError(null);
    setView('delete');
  };

  const handleCancel = () => {
    if (disabled) return;
    setError(null);
    setView('actions');
  };

  const handleRename = async () => {
    if (!canRename) return;
    setPending(true);
    setError(null);
    try {
      await rename(patternId, name);
      if (activeRef.current) closePopover();
    } catch (cause) {
      if (activeRef.current) setError(cause instanceof Error ? cause.message : 'Could not rename the pattern.');
    } finally {
      if (activeRef.current) setPending(false);
    }
  };

  const handleDelete = async () => {
    if (disabled) return;
    setPending(true);
    setError(null);
    try {
      await remove(patternId);
      if (activeRef.current) closePopover();
    } catch (cause) {
      if (activeRef.current) setError(cause instanceof Error ? cause.message : 'Could not delete the pattern.');
    } finally {
      if (activeRef.current) setPending(false);
    }
  };

  return (
    <div className="user-pattern-actions-content" aria-busy={pending}>
      {view === 'actions' ? <div ref={actionsRef}>
        <ControlPopover groups={[{
          id: 'pattern-management',
          items: [{
            id: 'rename-pattern',
            type: 'button',
            appearance: 'navigation',
            closeOnSelect: false,
            disabled,
            icon: <Pencil aria-hidden="true" size={14} strokeWidth={2.2} />,
            label: 'Rename…',
            onSelect: handleStartRename,
          }, {
            id: 'delete-pattern',
            type: 'button',
            appearance: 'navigation',
            closeOnSelect: false,
            disabled,
            icon: <Trash2 aria-hidden="true" size={14} strokeWidth={2.2} />,
            label: 'Delete…',
            onSelect: handleStartDelete,
          }],
        }]} />
      </div> : view === 'rename' ? <form className="user-pattern-rename-form"
        onSubmit={(event) => { event.preventDefault(); void handleRename(); }}>
        <TextInput
          ref={nameRef}
          aria-label="Pattern name"
          aria-describedby={error ? errorId : undefined}
          value={name}
          disabled={disabled}
          maxLength={MAX_PATTERN_NAME_LENGTH}
          onChange={(event) => { setName(event.currentTarget.value); setError(null); }}
        />
        {error && <p id={errorId} className="user-pattern-actions-message" role="alert">{error}</p>}
        <div className="user-pattern-actions-buttons">
          <Button disabled={disabled} onClick={handleCancel}>Cancel</Button>
          <Button disabled={!canRename} variant="primary" aria-label="Save pattern name"
            onClick={() => void handleRename()}>{pending ? 'Saving…' : 'Save'}</Button>
        </div>
      </form> : <>
        <p className="user-pattern-actions-message">Delete “{patternName}” from your library?</p>
        {error && <p className="user-pattern-actions-message" role="alert">{error}</p>}
        <div className="user-pattern-actions-buttons">
          <Button ref={cancelRef} disabled={disabled} onClick={handleCancel}>Cancel</Button>
          <Button disabled={disabled} aria-label={`Delete ${patternName} from your library`}
            onClick={() => void handleDelete()}>{pending ? 'Deleting…' : 'Delete'}</Button>
        </div>
      </>}
    </div>
  );
}

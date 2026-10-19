import { Plus, RefreshCw } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { MAX_PATTERN_NAME_LENGTH } from '../../../../simulation/patterns/userPattern';
import { captureUserPatternDraft, type UserPatternDraft } from '../../../../state/captureUserPatternDraft';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { Button } from '../../ui/Button';
import { PopoverTrigger, type PopoverTriggerContentRenderProps } from '../../ui/PopoverTrigger';
import { TextInput } from '../../ui/TextInput';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { PatternPreview, PatternPreviewStatus } from './PatternPreview';
import { PatternProperties } from './PatternProperties';
import './UserPatternCapturePopover.css';

type UserPatternCapturePopoverProps = {
  iconOnly?: boolean;
};

export function UserPatternCapturePopover({ iconOnly = false }: UserPatternCapturePopoverProps) {
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  const flat = useInstrumentStore((state) => state.displayMode === 'flat');
  const busy = useUserPatternStore((state) => state.busy);
  const canCapture = hasSelection && flat && !busy;
  return (
    <PopoverTrigger
      popoverLabel="Save selection as pattern"
      popoverClassName="user-pattern-capture-popover"
      renderTrigger={({ triggerRef, ariaControls, ariaExpanded, ariaHasPopup, disabled, onClick, onContextMenu }) => (
        <ToolbarButton
          ref={triggerRef}
          ariaControls={ariaControls}
          ariaExpanded={ariaExpanded}
          ariaHasPopup={ariaHasPopup}
          disabled={disabled || (!ariaExpanded && !canCapture)}
          label="Add pattern from selection"
          title={canCapture || ariaExpanded ? 'Add pattern from selection' : 'Select an area in the flat grid first'}
          size={26}
          text={iconOnly ? undefined : 'Add'}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          <Plus aria-hidden="true" size={14} strokeWidth={2.4} />
        </ToolbarButton>
      )}
    >
      {({ closePopover }) => <UserPatternCaptureForm closePopover={closePopover} />}
    </PopoverTrigger>
  );
}

function UserPatternCaptureForm({ closePopover }: PopoverTriggerContentRenderProps) {
  const [name, setName] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [capture, setCapture] = useState<{
    attempt: number;
    draft?: UserPatternDraft;
    error?: Error;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const requestRef = useRef<{ attempt: number; promise: Promise<UserPatternDraft> } | null>(null);
  const activeRef = useRef(true);
  const nameRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const savePattern = useUserPatternStore((state) => state.savePattern);
  const libraryBusy = useUserPatternStore((state) => state.busy);
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  const flat = useInstrumentStore((state) => state.displayMode === 'flat');
  const current = capture?.attempt === attempt ? capture : null;
  const capturing = current === null;
  const draft = capture?.draft;
  const canRefresh = hasSelection && flat && !capturing && !saving && !libraryBusy;
  const canSave = Boolean(draft && name.trim() && !capturing && !saving && !libraryBusy);

  useEffect(() => { nameRef.current?.focus(); }, []);

  useEffect(() => {
    activeRef.current = true;
    return () => { activeRef.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    // Reuse the same request during Strict Mode's effect setup/cleanup replay.
    if (requestRef.current?.attempt !== attempt) {
      requestRef.current = { attempt, promise: captureUserPatternDraft() };
    }
    void requestRef.current.promise.then(
      (result) => { if (active) setCapture({ attempt, draft: result }); },
      (error: unknown) => {
        if (active) setCapture((previous) => ({
          attempt,
          draft: previous?.draft,
          error: error instanceof Error ? error : new Error('Could not capture the selection.'),
        }));
      },
    );
    return () => { active = false; };
  }, [attempt]);

  const handleRefresh = () => {
    if (!canRefresh) return;
    setSaveError(null);
    setAttempt((value) => value + 1);
  };

  const handleSave = async () => {
    if (!canSave || !draft) return;
    setSaving(true);
    setSaveError(null);
    try {
      await savePattern(draft, name);
      if (activeRef.current) closePopover();
    } catch (error) {
      if (activeRef.current) setSaveError(error instanceof Error ? error.message : 'Could not save the pattern.');
    } finally {
      if (activeRef.current) setSaving(false);
    }
  };

  return (
    <form className="user-pattern-capture-form" aria-busy={capturing || saving}
      onSubmit={(event) => { event.preventDefault(); void handleSave(); }}>
      <TextInput
        ref={nameRef}
        aria-label="Pattern name"
        aria-describedby={saveError ? errorId : undefined}
        disabled={saving}
        maxLength={MAX_PATTERN_NAME_LENGTH}
        placeholder="Pattern name"
        value={name}
        onChange={(event) => { setName(event.currentTarget.value); setSaveError(null); }}
      />
      {draft ? <>
        <PatternPreview definition={draft.metadata.definition} pattern={draft.decoded} />
        <PatternProperties definition={draft.metadata.definition} />
        {draft.splitEnabled && <p className="user-pattern-capture-notice">
          Uses Region A’s rule; refractory states are clamped to its range. Regional behavior is not saved.
        </p>}
        {current?.error && <p className="user-pattern-capture-error" role="alert">
          Couldn’t refresh. Showing previous capture. {current.error.message}
        </p>}
      </> : <PatternPreviewStatus
        error={current?.error ?? null}
        loadingLabel="Capturing selection…"
      />}
      {saveError && <p id={errorId} className="user-pattern-capture-error" role="alert">{saveError}</p>}
      <div className="user-pattern-capture-actions">
        <Button
          aria-label="Refresh from current selection"
          disabled={!canRefresh}
          title={capturing ? 'Capturing selection…' : hasSelection && flat
            ? 'Refresh from current selection' : 'Select an area in the flat grid first'}
          icon={<RefreshCw aria-hidden="true" size={14} strokeWidth={2.4}
            className={`user-pattern-capture-refresh-icon${capturing ? ' is-capturing' : ''}`} />}
          onClick={handleRefresh}
        />
        <Button disabled={saving} onClick={() => closePopover()}>Cancel</Button>
        <Button disabled={!canSave} variant="primary" aria-label="Save pattern" onClick={() => void handleSave()}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
}

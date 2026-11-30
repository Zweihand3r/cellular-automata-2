import { Square } from 'lucide-react';
import { formatRecordingDuration } from '../simulation/export/canvasRecording';
import { getShortcutText } from './shortcuts/instrumentKeymap';
import {
  useCanvasExportStore,
  useCanvasRecordingProgress,
} from '../state/useCanvasExportStore';
import { useUiStore } from '../state/useUiStore';
import './RecordingIndicator.css';

/** Stays on screen while recording so a closed panel never hides an active capture. */
export function RecordingIndicator() {
  const status = useCanvasExportStore((state) => state.recordingStatus);
  const stopRecording = useCanvasExportStore((state) => state.stopRecording);
  const isBelowFps = useUiStore((state) => state.isFpsCounterVisible);
  const progress = useCanvasRecordingProgress();

  if (status === 'idle') {
    return null;
  }

  const isSaving = status === 'saving';
  const elapsed = formatRecordingDuration(progress?.elapsedMs ?? 0);
  const text = isSaving ? 'Saving…' : `${status === 'paused' ? 'Paused' : 'REC'} ${elapsed}`;
  const classes = ['recording-indicator', `is-${status}`, isBelowFps ? 'is-below-fps' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-label={isSaving ? 'Saving recording' : 'Stop recording'}
      disabled={isSaving}
      title={isSaving ? undefined : `Stop recording (${getShortcutText('record')})`}
      onClick={() => { void stopRecording(); }}
    >
      <span className="recording-indicator-dot" aria-hidden="true" />
      <span>{text}</span>
      {!isSaving && (
        <Square className="recording-indicator-stop" size={11} strokeWidth={2.5} aria-hidden="true" />
      )}
    </button>
  );
}

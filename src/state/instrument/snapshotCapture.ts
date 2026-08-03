import type { InstrumentMode } from '../../constants/instrumentModes';
import type { InstrumentSessionSnapshotSource } from '../snapshots/snapshotTypes';

type InstrumentSnapshotCaptureListener = (
  instrumentMode: InstrumentMode,
  source: InstrumentSessionSnapshotSource,
) => void;

let snapshotCaptureListener: InstrumentSnapshotCaptureListener | null = null;

export function setInstrumentSnapshotCaptureListener(
  listener: InstrumentSnapshotCaptureListener | null,
) {
  snapshotCaptureListener = listener;
}

export function notifyInstrumentSnapshotCaptured(
  instrumentMode: InstrumentMode,
  source: InstrumentSessionSnapshotSource,
) {
  snapshotCaptureListener?.(instrumentMode, source);
}

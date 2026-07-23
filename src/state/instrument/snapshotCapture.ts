import type { InstrumentSessionSnapshotSource } from '../snapshots/snapshotTypes';

type InstrumentSnapshotCaptureListener = (
  source: InstrumentSessionSnapshotSource,
) => void;

let snapshotCaptureListener: InstrumentSnapshotCaptureListener | null = null;

export function setInstrumentSnapshotCaptureListener(
  listener: InstrumentSnapshotCaptureListener | null,
) {
  snapshotCaptureListener = listener;
}

export function notifyInstrumentSnapshotCaptured(
  source: InstrumentSessionSnapshotSource,
) {
  snapshotCaptureListener?.(source);
}

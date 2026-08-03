import type { InstrumentMode } from '../../constants/instrumentModes';
import { useInstrumentModeStore } from '../useInstrumentModeStore';
import { useInstrumentStore } from '../useInstrumentStore';
import { useVolumeInstrumentStore } from '../useVolumeInstrumentStore';
import {
  createInstrumentSnapshot,
  createInstrumentSnapshotPatch,
} from './instrumentSnapshot';
import type { InstrumentSnapshot } from './snapshotTypes';
import {
  createVolumeInstrumentSnapshot,
  createVolumeInstrumentSnapshotPatch,
} from './volumeInstrumentSnapshot';

export function captureInstrumentSnapshot(
  instrumentMode: InstrumentMode,
): InstrumentSnapshot {
  return instrumentMode === '3d'
    ? createVolumeInstrumentSnapshot(useVolumeInstrumentStore.getState())
    : createInstrumentSnapshot(useInstrumentStore.getState());
}

export function applyInstrumentSnapshot(
  snapshot: InstrumentSnapshot,
  options: { applyGrid?: boolean } = {},
) {
  if (snapshot.type === '3d') {
    useVolumeInstrumentStore.setState((state) => (
      createVolumeInstrumentSnapshotPatch(snapshot, state, options)
    ));
  } else {
    useInstrumentStore.setState((state) => (
      createInstrumentSnapshotPatch(snapshot, state.seedApplyToken, {
        applyGrid: options.applyGrid,
        gridMetrics: state.gridMetrics,
      })
    ));
  }

  useInstrumentModeStore.getState().setInstrumentMode(snapshot.type);
}

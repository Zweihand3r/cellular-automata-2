import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type InstrumentSnapshot,
  type InstrumentSnapshotState,
} from './snapshotTypes';

export type InstrumentSnapshotInput = InstrumentSnapshotState;

export function createInstrumentSnapshot(
  state: InstrumentSnapshotInput,
): InstrumentSnapshot {
  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    state: cloneSnapshotState(state),
  };
}

export function createInstrumentSnapshotPatch(
  snapshot: InstrumentSnapshot,
  seedApplyToken: number,
) {
  return {
    ...cloneSnapshotState(snapshot.state),
    seedApplyToken: seedApplyToken + 1,
  };
}

export function areInstrumentSnapshotsEqual(
  left: InstrumentSnapshot,
  right: InstrumentSnapshot,
) {
  return getInstrumentSnapshotKey(left) === getInstrumentSnapshotKey(right);
}

export function getInstrumentSnapshotKey(snapshot: InstrumentSnapshot) {
  return JSON.stringify(snapshot);
}

function cloneSnapshotState(state: InstrumentSnapshotState): InstrumentSnapshotState {
  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    brushEnabled: state.brushEnabled,
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushShape: state.brushShape,
    brushSize: state.brushSize,
    customBrushAvailable: state.customBrushAvailable,
    customBrushPatternId: state.customBrushPatternId,
    customBrushParameters: { ...state.customBrushParameters },
    customBrushSeedValue: state.customBrushSeedValue,
    lineages: state.lineages.map((lineage) => ({ ...lineage })),
    selectedLineageId: state.selectedLineageId,
    cellSize: state.cellSize,
    displayMode: state.displayMode,
    wrapGrid: state.wrapGrid,
    viewportZoom: state.viewportZoom,
    planetAtmosphereMode: state.planetAtmosphereMode,
    planetMapWidth: state.planetMapWidth,
    planetProjection: state.planetProjection,
    planetSpinRpm: state.planetSpinRpm,
    rule: {
      ...state.rule,
      birth: [...state.rule.birth],
      survival: [...state.rule.survival],
    },
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedValue: state.seedValue,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    decayAliveColor: state.decayAliveColor,
    neighborAliveColor: state.neighborAliveColor,
    neighborCountTarget: state.neighborCountTarget,
    lineageColorEnabled: state.lineageColorEnabled,
    lineageMixAmount: state.lineageMixAmount,
    shadingMode: state.shadingMode,
    eventGradientStops: state.eventGradientStops.map((stop) => ({ ...stop })),
    ageGradientStops: state.ageGradientStops.map((stop) => ({ ...stop })),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    neighborGradientStops: state.neighborGradientStops.map((stop) => ({ ...stop })),
    decayGradientStops: state.decayGradientStops.map((stop) => ({ ...stop })),
    decayLength: state.decayLength,
    decayLoop: state.decayLoop,
    experimentalGlowEnabled: state.experimentalGlowEnabled,
    experimentalGlowRadius: state.experimentalGlowRadius,
    trailAmount: state.trailAmount,
    randomizerLocks: { ...state.randomizerLocks },
  };
}

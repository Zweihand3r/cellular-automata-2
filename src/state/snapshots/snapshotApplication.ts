import type { InstrumentMode } from '../../constants/instrumentModes';
import { useInstrumentModeStore } from '../useInstrumentModeStore';
import { restoreEmbeddedUserPatterns } from '../../simulation/patterns/patternCatalog';
import { useUserPatternStore } from '../useUserPatternStore';
import { useInstrumentStore } from '../useInstrumentStore';
import { useRandomizerStore } from '../useRandomizerStore';
import { useVolumeInstrumentStore } from '../useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../useVolumeRandomizerStore';
import { rebaseVisualGenerationContextColors } from '../../visual/visualGenerationContext';
import {
  createInstrumentSnapshot,
  createInstrumentSnapshotPatch,
} from './instrumentSnapshot';
import type { InstrumentSnapshot } from './snapshotTypes';
import {
  createVolumeInstrumentSnapshot,
  createVolumeInstrumentSnapshotPatch,
} from './volumeInstrumentSnapshot';
import {
  cancelPendingPatternPayload,
  getPatternPayloadVersion,
  prepareLatestPatternPayload,
} from '../patternPayloadActions';

let snapshotApplyVersion = 0;

export function captureInstrumentSnapshot(
  instrumentMode: InstrumentMode,
): InstrumentSnapshot {
  return instrumentMode === '3d'
    ? createVolumeInstrumentSnapshot(useVolumeInstrumentStore.getState())
    : createInstrumentSnapshot(useInstrumentStore.getState());
}

export async function applyInstrumentSnapshot(
  snapshot: InstrumentSnapshot,
  options: { applyGrid?: boolean } = {},
): Promise<boolean> {
  const applyVersion = ++snapshotApplyVersion;
  cancelPendingPatternPayload('seed');
  cancelPendingPatternPayload('brush');
  const seedPayloadVersion = getPatternPayloadVersion('seed');
  const initialBrushPayloadVersion = getPatternPayloadVersion('brush');
  if (snapshot.type === '2d' && snapshot.userPatterns.length > 0) {
    await useUserPatternStore.getState().load();
    await restoreEmbeddedUserPatterns(snapshot.userPatterns);
    if (applyVersion !== snapshotApplyVersion
      || seedPayloadVersion !== getPatternPayloadVersion('seed')
      || initialBrushPayloadVersion !== getPatternPayloadVersion('brush')) return false;
  }
  const needsBrushPayload = snapshot.type === '2d'
    && snapshot.state.brushShape === 'pattern';

  const brushPayloadReady = needsBrushPayload
    ? prepareLatestPatternPayload(
        'brush',
        snapshot.state.fixedBrushPattern.patternId,
      )
    : Promise.resolve(true);

  const brushPayloadVersion = getPatternPayloadVersion('brush');
  const brushReady = await brushPayloadReady;

  if (
    !brushReady
    || applyVersion !== snapshotApplyVersion
    || seedPayloadVersion !== getPatternPayloadVersion('seed')
    || brushPayloadVersion !== getPatternPayloadVersion('brush')
  ) {
    return false;
  }

  if (snapshot.type === '3d') {
    useVolumeInstrumentStore.setState((state) => (
      createVolumeInstrumentSnapshotPatch(snapshot, state, options)
    ));
    const appliedState = useVolumeInstrumentStore.getState();
    useVolumeRandomizerStore.setState((state) => ({
      visualGenerationContext: rebaseVisualGenerationContextColors(
        state.visualGenerationContext,
        {
          ageGradientStops: appliedState.ageGradientStops,
          backgroundColor: appliedState.backgroundColor,
          refractoryGradientStops: appliedState.refractoryGradientStops,
          trailGradientStops: appliedState.trailGradientStops,
        },
      ),
    }));
  } else {
    useInstrumentStore.setState((state) => (
      createInstrumentSnapshotPatch(snapshot, state.seedApplyToken, {
        applyGrid: options.applyGrid,
        gridMetrics: state.gridMetrics,
      })
    ));

    const appliedState = useInstrumentStore.getState();
    useRandomizerStore.setState((state) => ({
      visualGenerationContext: rebaseVisualGenerationContextColors(
        state.visualGenerationContext,
        {
          ageGradientStops: appliedState.ageGradientStops,
          backgroundColor: appliedState.backgroundColor,
          refractoryGradientStops: appliedState.refractoryGradientStops,
          trailGradientStops: appliedState.trailGradientStops,
        },
      ),
    }));
  }

  useInstrumentModeStore.getState().setInstrumentMode(snapshot.type);
  return true;
}

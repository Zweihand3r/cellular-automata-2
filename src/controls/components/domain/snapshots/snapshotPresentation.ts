import {
  getVolumeMaxNeighborCount,
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../../../constants/volumeDefaults';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  getRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { getRefractoryStateCount } from '../../../../simulation/rules/ruleStateCount';
import { getMaximumActiveRuleStateCount } from '../../../../simulation/rules/ruleSplit';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { getSeedPattern } from '../../../../simulation/seeding/seedPatterns';
import type {
  SeedParameter,
  SeedParameterValues,
} from '../../../../simulation/seeding/seedTypes';
import { getVolumeSeedPattern } from '../../../../simulation/volume/seeding/volumeSeedPatterns';
import { getVolumeRefractoryStateCount } from '../../../../simulation/volume/rules/volumeRule';
import type { InstrumentSnapshot } from '../../../../state/snapshots/snapshotTypes';
import {
  getVisualCompositionId,
  getVisualCompositionRecipe,
} from '../../../../constants/visualCompositions';
import type { CellShape } from '../../../../constants/cellShapes';
import type {
  CellSizingMode,
  CellSizingSettings,
} from '../../../../constants/cellSizing';

export type SnapshotStateDetail = {
  label: string;
  value: string;
};

export function createSnapshotDescriptor(snapshot: InstrumentSnapshot) {
  return [
    snapshot.type === '3d' ? '3D' : '2D',
    createSnapshotRuleLabel(snapshot),
    createSnapshotSeedLabel(snapshot),
    createSnapshotVisualLabel(snapshot),
  ].join(' · ');
}

export function createSnapshotStateDetails(
  snapshot: InstrumentSnapshot,
): SnapshotStateDetail[] {
  const state = snapshot.state;

  return [
    { label: 'Rule', value: createSnapshotRuleLabel(snapshot) },
    { label: 'Seed', value: createSnapshotSeedLabel(snapshot) },
    { label: 'Seed area', value: createSeedAreaLabel(snapshot) },
    {
      label: snapshot.type === '3d' ? 'Volume' : 'Grid',
      value: createGridLabel(snapshot),
    },
    ...(snapshot.type === '3d'
      ? [{ label: 'Camera', value: createVolumeCameraLabel(snapshot) }]
      : []),
    { label: 'Visual', value: createSnapshotVisualLabel(snapshot) },
    ...createVisualStateDetails(snapshot),
    {
      label: 'Lineages',
      value: state.lineages.length <= 1
        ? 'Disabled'
        : `${state.lineages.length} enabled`,
    },
  ];
}

function createVolumeCameraLabel(
  snapshot: Extract<InstrumentSnapshot, { type: '3d' }>,
) {
  if (snapshot.state.cameraMode === 'orbit') {
    return snapshot.state.autoRotate ? 'Orbit · auto rotate' : 'Orbit';
  }

  return [
    'Fly',
    `${snapshot.state.flyCameraSpeed} u/s`,
    `${snapshot.state.flyCameraAcceleration}× accel`,
    `${snapshot.state.flyCameraBraking}× brake`,
  ].join(' · ');
}

function createSnapshotRuleLabel(snapshot: InstrumentSnapshot) {
  if (snapshot.type === '3d') {
    const neighborhood = VOLUME_NEIGHBORHOOD_OPTIONS.find(
      (option) => option.value === snapshot.state.ruleNeighborhood,
    );

    return formatRuleNotation(snapshot.state.rule, {
      maxNeighborCount: getVolumeMaxNeighborCount(
        snapshot.state.ruleNeighborhood,
      ),
      neighborhoodLabel: neighborhood?.notationLabel,
    });
  }

  const neighborhood = getRuleNeighborhood(
    getRuleNeighborhoodId(snapshot.state.ruleNeighborhoodMask),
  );
  const notationMaxNeighborCount = Math.max(
    getActiveRuleNeighborCount(snapshot.state.ruleNeighborhoodMask),
    ...snapshot.state.rule.birth,
    ...snapshot.state.rule.survival,
  );

  return formatRuleNotation(snapshot.state.rule, {
    maxNeighborCount: notationMaxNeighborCount,
    neighborhoodLabel: neighborhood.notationLabel,
  });
}

function createSnapshotSeedLabel(snapshot: InstrumentSnapshot) {
  if (snapshot.type === '3d') {
    const pattern = getVolumeSeedPattern(snapshot.state.seedPatternId);
    const dimensions = snapshot.grid ?? {
      width: snapshot.state.seedRegion.width,
      height: snapshot.state.seedRegion.height,
      depth: snapshot.state.seedRegion.depth,
    };
    const variant = resolveSeedVariantLabel(
      pattern.variantParameterId,
      snapshot.state.seedParameters,
      pattern.getParameters(dimensions),
    );

    return variant ? `${pattern.name} · ${variant}` : pattern.name;
  }

  const pattern = getSeedPattern(snapshot.state.seedPatternId);
  const columns = snapshot.grid?.columns ?? snapshot.state.seedRegion.width;
  const rows = snapshot.grid?.rows ?? snapshot.state.seedRegion.height;
  const gridMetrics = {
    autoColumns: columns,
    autoRows: rows,
    cellSize: snapshot.grid?.cellSize ?? 1,
    columns,
    maxColumns: columns,
    maxRows: rows,
    rows,
  };
  const variant = resolveSeedVariantLabel(
    pattern.variantParameterId,
    snapshot.state.seedParameters,
    pattern.getParameters(gridMetrics),
  );

  return variant ? `${pattern.name} · ${variant}` : pattern.name;
}

function createSnapshotVisualLabel(snapshot: InstrumentSnapshot) {
  return getVisualCompositionRecipe(
    getVisualCompositionId(snapshot.state.visualLayers),
  ).label;
}

function createVisualStateDetails(
  snapshot: InstrumentSnapshot,
): SnapshotStateDetail[] {
  if (snapshot.type === '3d') {
    const details: SnapshotStateDetail[] = [];

    details.push({
      label: 'Alive color',
      value: snapshot.state.monoColorEnabled ? 'On' : 'Off',
    });

    details.push({
      label: 'Cell sizing',
      value: formatCellSizing(
        snapshot.state.cellSizingEnabled,
        snapshot.state.cellSizing,
      ),
    });

    if (snapshot.state.visualLayers.age) {
      details.push({
        label: 'Age',
        value: formatPhaseDetails(
          snapshot.state.ageLength,
          snapshot.state.ageLoop,
          snapshot.state.ageGradientStops.length,
        ),
      });
    }

    if (snapshot.state.visualLayers.refractory) {
      const stateCount = getVolumeRefractoryStateCount(
        snapshot.state.rule.stateCount,
      );

      details.push({
        label: 'Refractory',
        value: `${stateCount} ${stateCount === 1 ? 'state' : 'states'} · ${formatStopCount(snapshot.state.refractoryGradientStops.length)}`,
      });
    }

    if (snapshot.state.visualLayers.trails) {
      details.push({
        label: 'Trails',
        value: [
          formatPhaseDetails(
            snapshot.state.trailLength,
            snapshot.state.trailLoop,
            snapshot.state.trailGradientStops.length,
          ),
          snapshot.state.trailOnset === 'after-refractory'
            ? 'after refractory'
            : 'at death',
        ].join(' / '),
      });
    }

    return details;
  }

  const details: SnapshotStateDetail[] = [];

  details.push({
    label: 'Alive color',
    value: snapshot.state.monoColorEnabled ? 'On' : 'Off',
  });

  details.push({
    label: 'Glow',
    value: snapshot.state.glowEnabled
      ? `On · ${snapshot.state.glowRadius} ${
          snapshot.state.glowRadius === 1 ? 'cell' : 'cells'
        }`
      : 'Off',
  });

  details.push({
    label: 'Persistence',
    value: snapshot.state.persistenceAmount > 0
      ? `${Math.round(snapshot.state.persistenceAmount * 100)}%`
      : 'Off',
  });

  details.push({
    label: 'Cell shape',
    value: formatCellShape(snapshot.state.cellShape),
  });

  details.push({
    label: 'Cell sizing',
    value: formatCellSizing(
      snapshot.state.cellSizingEnabled,
      snapshot.state.cellSizing,
    ),
  });

  details.push({
    label: 'Age',
    value: formatLayerState(
      snapshot.state.visualLayers.age,
      formatPhaseDetails(
        snapshot.state.ageLength,
        snapshot.state.ageLoop,
        snapshot.state.ageGradientStops.length,
      ),
    ),
  });

  const stateCount = getRefractoryStateCount(
    getMaximumActiveRuleStateCount(
      snapshot.state.rule.stateCount,
      snapshot.state.ruleSplit,
    ),
  );

  details.push({
    label: 'Refractory',
    value: formatLayerState(
      snapshot.state.visualLayers.refractory,
      `${stateCount} ${stateCount === 1 ? 'state' : 'states'} · ${formatStopCount(snapshot.state.refractoryGradientStops.length)}`,
    ),
  });

  details.push({
    label: 'Trails',
    value: formatLayerState(
      snapshot.state.visualLayers.trails,
      [
        formatPhaseDetails(
          snapshot.state.trailLength,
          snapshot.state.trailLoop,
          snapshot.state.trailGradientStops.length,
        ),
        snapshot.state.trailOnset === 'after-refractory'
          ? 'after refractory'
          : 'at death',
      ].join(' · '),
    ),
  });

  if (
    snapshot.state.ruleSplit.enabled
    && !snapshot.state.regionBComposition.matchesRegionA
  ) {
    details.push({
      label: 'Region B composition',
      value: getVisualCompositionRecipe(
        getVisualCompositionId(snapshot.state.regionBComposition.visualLayers),
      ).label,
    });
  }

  return details;
}

function formatLayerState(enabled: boolean, details: string) {
  return `${enabled ? 'On' : 'Off'} · ${details}`;
}

function formatSizingMode(mode: CellSizingMode) {
  return `${mode.charAt(0).toUpperCase()}${mode.slice(1)}`;
}

function formatCellSizing(
  enabled: boolean,
  cellSizing: CellSizingSettings,
) {
  return enabled
    ? [
        `Living ${formatSizingMode(cellSizing.living.mode)}`,
        `Refractory ${formatSizingMode(cellSizing.refractory.mode)}`,
        `Trails ${formatSizingMode(cellSizing.trails.mode)}`,
      ].join(' · ')
    : 'Off';
}

function formatCellShape(shape: CellShape) {
  return `${shape.charAt(0).toUpperCase()}${shape.slice(1)}`;
}

function resolveSeedVariantLabel(
  variantParameterId: string | undefined,
  parameterValues: SeedParameterValues,
  parameters: SeedParameter[],
) {
  if (!variantParameterId) {
    return null;
  }

  const value = parameterValues[variantParameterId];
  const parameter = parameters.find(
    (candidate) => candidate.id === variantParameterId,
  );

  if (value === undefined) {
    return null;
  }

  if (parameter?.type === 'select') {
    return parameter.options.find(
      (option) => String(option.value) === String(value),
    )?.label ?? String(value);
  }

  return String(value);
}

function formatPhaseDetails(
  length: number,
  loop: boolean,
  stopCount: number,
) {
  return `${length} steps · ${loop ? 'loop' : 'hold'} · ${formatStopCount(stopCount)}`;
}

function formatStopCount(stopCount: number) {
  return `${stopCount} ${stopCount === 1 ? 'stop' : 'stops'}`;
}

function createSeedAreaLabel(snapshot: InstrumentSnapshot) {
  if (snapshot.type === '3d') {
    const { seedRegion } = snapshot.state;
    const isCentered = [
      seedRegion.xOffset,
      seedRegion.yOffset,
      seedRegion.zOffset,
    ].every((offset) => offset === 0);

    return [
      `${seedRegion.width} × ${seedRegion.height} × ${seedRegion.depth}`,
      isCentered ? 'centered' : 'offset',
    ].join(' · ');
  }

  const { seedRegion } = snapshot.state;
  const isCentered = [seedRegion.xOffset, seedRegion.yOffset]
    .every((offset) => offset === 0);

  return [
    `${seedRegion.width} × ${seedRegion.height}`,
    isCentered ? 'centered' : 'offset',
  ].join(' · ');
}

function createGridLabel(snapshot: InstrumentSnapshot) {
  if (snapshot.type === '3d') {
    const dimensions = snapshot.grid
      ? `${snapshot.grid.width} × ${snapshot.grid.height} × ${snapshot.grid.depth}`
      : 'Current size';
    const shape = snapshot.state.worldShape === 'sphere' ? 'Sphere' : 'Cube';
    const boundary = snapshot.state.wrapVolume ? 'wrap' : 'bounded';

    return `${dimensions} · ${shape} · ${boundary}`;
  }

  const dimensions = snapshot.grid
    ? `${snapshot.grid.columns} × ${snapshot.grid.rows}`
    : 'Current size';
  const display = snapshot.state.displayMode === 'spatial'
    ? `${snapshot.state.sceneForm === 'planet' ? 'Planet' : snapshot.state.surfaceType === 'smooth' ? 'Landscape' : 'Cityscape'} (2.5D)`
    : 'Flat';
  const boundary = snapshot.state.wrapGrid ? 'wrap' : 'bounded';

  return `${dimensions} · ${display} · ${boundary}`;
}

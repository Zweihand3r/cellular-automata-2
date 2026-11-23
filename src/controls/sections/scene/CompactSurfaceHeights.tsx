import type { CellSizingLayerId } from '../../../constants/cellSizing';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import {
  selectLivingCellColorsVisible,
  selectMaximumActiveRuleStateCount,
  useInstrumentStore,
  type InstrumentState,
} from '../../../state/useInstrumentStore';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { CellMotionCurveThumbnail } from '../../components/domain/visual/CellMotionCurveThumbnail';
import { getCellSizingMotionLabel } from '../../components/domain/visual/cellSizingMotionOptions';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { PopoverButton } from '../../components/ui/PopoverButton';
import { SurfaceHeightProfileControls } from './SurfaceHeightControls';
import {
  SURFACE_HEIGHT_LAYERS,
  SURFACE_HEIGHT_LAYER_LABELS,
} from './surfaceHeightLayers';
import './CompactSurfaceHeights.css';

// Keeps low profiles readable when every layer is short.
const MIN_THUMBNAIL_SCALE = 4;

/** Whether a layer currently produces any height in the scene. */
function selectHeightLayerActive(state: InstrumentState, layer: CellSizingLayerId) {
  switch (layer) {
    case 'living':
      return selectLivingCellColorsVisible(state);
    case 'refractory':
      return state.visualLayers.refractory
        && getRefractoryStateCount(selectMaximumActiveRuleStateCount(state)) > 0;
    default:
      return state.visualLayers.trails;
  }
}

/** One chip per layer: a curve preview and its top height, opening that layer's editor. */
export function CompactSurfaceHeights() {
  const surfaceHeights = useInstrumentStore((state) => state.surfaceHeights);
  const scaleMax = Math.max(
    MIN_THUMBNAIL_SCALE,
    ...SURFACE_HEIGHT_LAYERS.map((layer) => surfaceHeights[layer].maxHeight),
  );

  return (
    <ControlFieldRow
      label={<ControlLockLabel label="Heights" target="surfaceHeights" />}
    >
      <span className="compact-surface-heights">
        {SURFACE_HEIGHT_LAYERS.map((layer) => (
          <SurfaceHeightChip key={layer} layer={layer} scaleMax={scaleMax} />
        ))}
      </span>
    </ControlFieldRow>
  );
}

function SurfaceHeightChip({ layer, scaleMax }: { layer: CellSizingLayerId; scaleMax: number }) {
  const profile = useInstrumentStore((state) => state.surfaceHeights[layer]);
  const active = useInstrumentStore((state) => selectHeightLayerActive(state, layer));
  const label = SURFACE_HEIGHT_LAYER_LABELS[layer];
  const height = formatHeight(profile.maxHeight);
  const description = `${label} height: ${getCellSizingMotionLabel(profile.mode)}, up to ${height} cells${
    active ? '' : ' (layer hidden)'
  }`;

  return (
    <PopoverButton
      className={[
        'compact-surface-height-chip',
        active ? '' : 'is-inactive',
      ].filter(Boolean).join(' ')}
      icon={(
        <CellMotionCurveThumbnail
          profile={{
            mode: profile.mode,
            minimum: profile.minHeight,
            maximum: profile.maxHeight,
          }}
          scaleMax={scaleMax}
        />
      )}
      label={description}
      popoverClassName="compact-surface-height-popover"
      popoverLabel={`${label} height`}
      triggerContent={height}
    >
      <SurfaceHeightProfileControls layer={layer} />
    </PopoverButton>
  );
}

function formatHeight(value: number) {
  return Number(value.toFixed(2)).toString();
}

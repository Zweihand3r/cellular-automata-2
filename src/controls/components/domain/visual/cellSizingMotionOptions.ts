import {
  CELL_SIZING_MODE_OPTIONS,
  REFRACTORY_CELL_SIZING_MODE_OPTIONS,
  type CellSizingMode,
} from '../../../../constants/cellSizing';
import type { SelectOption } from '../../ui/select/Select';
import {
  CurveFixedIcon,
  CurveGrowIcon,
  CurvePulseIcon,
  CurveShrinkIcon,
} from '../../ui/icons/CurveMotionIcons';

const CELL_SIZING_MODE_ICONS = {
  fixed: CurveFixedIcon,
  grow: CurveGrowIcon,
  shrink: CurveShrinkIcon,
  pulse: CurvePulseIcon,
} satisfies Record<CellSizingMode, typeof CurveFixedIcon>;

export const CELL_SIZING_SELECT_OPTIONS: readonly SelectOption<CellSizingMode>[] =
  CELL_SIZING_MODE_OPTIONS.map((option) => ({
    ...option,
    icon: CELL_SIZING_MODE_ICONS[option.value],
  }));

export const REFRACTORY_CELL_SIZING_SELECT_OPTIONS:
  readonly SelectOption<CellSizingMode>[] =
  REFRACTORY_CELL_SIZING_MODE_OPTIONS.map((option) => ({
    ...option,
    icon: CELL_SIZING_MODE_ICONS[option.value],
  }));

export function getCellSizingMotionLabel(mode: CellSizingMode) {
  return CELL_SIZING_MODE_OPTIONS.find(
    (option) => option.value === mode,
  )?.label ?? mode;
}

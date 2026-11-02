import { cellSizingValue } from '../../../../simulation/shaders/cellSizing';
import { clamp } from '../../../../utilities/numberUtils';
import {
  buildCellMotionPath,
  type CellMotionProfileValue,
} from './cellMotionCurve';
import './CellMotionCurveThumbnail.css';

const WIDTH = 20;
const HEIGHT = 12;
const INSET = 1.5;
const SAMPLES = 16;

export type CellMotionCurveThumbnailProps = {
  profile: CellMotionProfileValue;
  /** Value drawn at the top edge, so sibling thumbnails share one scale. */
  scaleMax: number;
};

/** A tiny, decorative plot of one profile over its phase. */
export function CellMotionCurveThumbnail({ profile, scaleMax }: CellMotionCurveThumbnailProps) {
  const toX = (phase: number) => INSET + (WIDTH - 2 * INSET) * phase;
  const toY = (phase: number) => {
    const value = cellSizingValue(profile.mode, profile.minimum, profile.maximum, phase);
    const share = scaleMax > 0 ? clamp(value / scaleMax, 0, 1) : 0;

    return HEIGHT - INSET - (HEIGHT - 2 * INSET) * share;
  };

  return (
    <svg
      aria-hidden="true"
      className="cell-motion-curve-thumbnail"
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH}
    >
      <path d={buildCellMotionPath(0, 1, toX, toY, SAMPLES)} />
    </svg>
  );
}

import { SCENE_BLACK_BACKGROUND_COLOR } from '../../../constants/scene';
import { hexToRgb } from '../../../constants/visualPresets';
import type { EngineVisualSettings } from '../engineTypes';

const BLACK_BACKGROUND = hexToRgb(SCENE_BLACK_BACKGROUND_COLOR);

export function resolveSceneBackground(
  background: EngineVisualSettings['backgroundColor'],
  blackBackground: boolean,
) {
  return blackBackground ? BLACK_BACKGROUND : background;
}

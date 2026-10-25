import type { ControlReferenceItem } from '../reference/controlReferenceModel';

export const NORMAL_CAMERA_CONTROLS: ControlReferenceItem[] = [
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Rotate camera around target' },
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Zoom camera' },
  { control: { type: 'mouse-button', button: 'right', label: 'RMB' }, action: 'Pan camera' },
];
export const FLY_CAMERA_CONTROLS: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'WASD' }, action: 'Fly forward, left, back, and right' },
  { control: { type: 'key', label: 'Q / E' }, action: 'Fly down and up' },
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Capture mouse look' },
  { control: { type: 'key', label: 'Esc' }, action: 'Release mouse look' },
];
export const CAMERA_SHORTCUTS: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'F' }, action: 'Toggle Normal/Fly camera' },
  { control: { type: 'key', label: 'V' }, action: 'Reset camera' },
];

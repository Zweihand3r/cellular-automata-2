import { createLucideIcon } from 'lucide-react';

export const ViewOverheadIcon = createLucideIcon('view-overhead', [
  ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2', key: 'grid-outline' }],
  ['path', { d: 'M12 4v16M4 12h16', key: 'grid-lines' }],
]);

export const ViewAerialIcon = createLucideIcon('view-aerial', [
  ['path', { d: 'M7 4h10l5 16H2Z', key: 'grid-outline' }],
  ['path', { d: 'M12 4v16M4.5 12h15', key: 'grid-lines' }],
]);

export const ViewCornerIcon = createLucideIcon('view-corner', [
  ['path', { d: 'm12 5 10 7-10 7-10-7Z', key: 'grid-outline' }],
  ['path', { d: 'm7 8.5 10 7m0-7-10 7', key: 'grid-lines' }],
]);

export const ViewObliqueIcon = createLucideIcon('view-oblique', [
  ['path', { d: 'M7 10h10l5 8H2Z', key: 'grid-outline' }],
  ['path', { d: 'M12 10v8M4.5 14h15', key: 'grid-lines' }],
]);

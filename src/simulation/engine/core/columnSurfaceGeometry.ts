import { BoxGeometry, InstancedBufferGeometry } from 'three';

export function createColumnSurfaceGeometry() {
  const source = new BoxGeometry(1, 1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(source.getIndex()?.clone() ?? null);
  geometry.setAttribute('position', source.getAttribute('position').clone());
  geometry.setAttribute('normal', source.getAttribute('normal').clone());
  geometry.instanceCount = 0;
  source.dispose();
  return geometry;
}

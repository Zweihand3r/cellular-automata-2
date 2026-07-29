import { volumeWorldDomainShader } from './volumeWorldDomainShader';

export const volumeWorldMaskFragmentShader = /* glsl */ `
precision highp float;
precision highp int;

uniform sampler2D stateTexture;
uniform ivec3 volumeSize;
uniform ivec2 atlasTiles;
uniform int worldShape;

out vec4 outputColor;

ivec2 atlasTexelFor(ivec3 cell) {
  ivec2 tile = ivec2(
    cell.z % atlasTiles.x,
    cell.z / atlasTiles.x
  );

  return tile * volumeSize.xy + cell.xy;
}

${volumeWorldDomainShader}

void main() {
  ivec2 atlasTexel = ivec2(gl_FragCoord.xy);
  ivec2 tile = atlasTexel / volumeSize.xy;
  ivec2 cellXY = atlasTexel - tile * volumeSize.xy;
  int z = tile.y * atlasTiles.x + tile.x;

  if (z >= volumeSize.z) {
    outputColor = vec4(0.0);
    return;
  }

  ivec3 cell = ivec3(cellXY, z);

  if (!isCellInVolumeWorld(cell, volumeSize, worldShape)) {
    outputColor = vec4(0.0);
    return;
  }

  outputColor = texelFetch(
    stateTexture,
    atlasTexelFor(cell),
    0
  );
}
`;

import {
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../constants/visualEffects';

// The composed base texture marks exactly alive cells in alpha while Glow
// reads it (cell sizing, which owns that alpha otherwise, is off with Glow),
// so each sample needs one fetch.
export const glowFragmentShader = /* glsl */ `
uniform sampler2D baseTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float glowRadius;
varying vec2 vUv;

vec4 localLiveGlow(ivec2 cell) {
  ivec2 gridCells = ivec2(gridSize);
  vec3 glowColor = vec3(0.0);
  float liveWeight = 0.0;
  float totalWeight = 0.0;
  float radius = clamp(glowRadius, ${MIN_GLOW_RADIUS}.0, ${MAX_GLOW_RADIUS}.0);
  float radiusSquared = radius * radius;
  int reach = int(radius);

  // Visit only the disc's rows and spans; the distance test keeps its exact edge.
  for (int y = -reach; y <= reach; y++) {
    float rowSquared = float(y * y);
    int rowReach = int(sqrt(radiusSquared - rowSquared) + 0.001);

    for (int x = -rowReach; x <= rowReach; x++) {
      float distanceSquared = float(x * x) + rowSquared;

      if ((x == 0 && y == 0) || distanceSquared > radiusSquared) {
        continue;
      }

      float weight = 1.0 / (1.0 + distanceSquared);
      vec4 source;

      totalWeight += weight;

      // As in the rule step: fract wraps texel centres (across any number of
      // grid widths) faster than integers, and whole texels bound-check faster.
      if (wrapGrid) {
        source = texture2D(baseTexture, fract(vUv + vec2(x, y) / gridSize));
      } else {
        ivec2 position = cell + ivec2(x, y);

        if (
          any(lessThan(position, ivec2(0))) ||
          any(greaterThanEqual(position, gridCells))
        ) {
          continue;
        }

        source = texelFetch(baseTexture, position, 0);
      }

      glowColor += source.rgb * source.a * weight;
      liveWeight += source.a * weight;
    }
  }

  vec3 averageColor = liveWeight > 0.0 ? glowColor / liveWeight : vec3(0.0);
  float glowAmount = totalWeight > 0.0 ? liveWeight / totalWeight : 0.0;

  return vec4(averageColor, glowAmount);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  vec3 baseColor = texelFetch(baseTexture, cell, 0).rgb;
  vec4 glow = localLiveGlow(cell);
  float glowAmount = smoothstep(0.02, 0.42, glow.a);
  vec3 color = baseColor + glow.rgb * glowAmount * 0.72;

  gl_FragColor = vec4(color, 1.0);
}
`;

import { cellStateShader } from '../cellState';
import {
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../constants/visualEffects';

export const glowFragmentShader = /* glsl */ `
uniform sampler2D baseTexture;
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float glowRadius;
varying vec2 vUv;

${cellStateShader}

vec2 sampleUvAt(vec2 offset) {
  vec2 sampleUv = vUv + offset / gridSize;

  if (wrapGrid) {
    return fract(sampleUv);
  }

  if (
    sampleUv.x < 0.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.x >= 1.0 ||
    sampleUv.y >= 1.0
  ) {
    return vec2(-1.0);
  }

  return sampleUv;
}

vec4 localLiveGlow() {
  vec3 glowColor = vec3(0.0);
  float liveWeight = 0.0;
  float totalWeight = 0.0;
  float radius = clamp(glowRadius, ${MIN_GLOW_RADIUS}.0, ${MAX_GLOW_RADIUS}.0);
  float radiusSquared = radius * radius;

  for (int y = -${MAX_GLOW_RADIUS}; y <= ${MAX_GLOW_RADIUS}; y++) {
    for (int x = -${MAX_GLOW_RADIUS}; x <= ${MAX_GLOW_RADIUS}; x++) {
      if (x != 0 || y != 0) {
        vec2 offset = vec2(float(x), float(y));
        float distanceSquared = dot(offset, offset);

        if (distanceSquared <= radiusSquared) {
          vec2 sampleUv = sampleUvAt(offset);
          float weight = 1.0 / (1.0 + distanceSquared);

          totalWeight += weight;

          if (sampleUv.x >= 0.0) {
            float alive = isAliveCellState(texture2D(stateTexture, sampleUv).r);
            vec3 sourceColor = texture2D(baseTexture, sampleUv).rgb;

            glowColor += sourceColor * alive * weight;
            liveWeight += alive * weight;
          }
        }
      }
    }
  }

  vec3 averageColor = liveWeight > 0.0 ? glowColor / liveWeight : vec3(0.0);
  float glowAmount = totalWeight > 0.0 ? liveWeight / totalWeight : 0.0;

  return vec4(averageColor, glowAmount);
}

void main() {
  vec3 baseColor = texture2D(baseTexture, vUv).rgb;
  vec4 glow = localLiveGlow();
  float glowAmount = smoothstep(0.02, 0.42, glow.a);
  vec3 color = baseColor + glow.rgb * glowAmount * 0.72;

  gl_FragColor = vec4(color, 1.0);
}
`;

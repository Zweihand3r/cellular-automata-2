import {
  createRuleSplitContinuousSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';

const regionOutlineFragmentShaderCache = new Map<
  RuleSplitSelectorShaderKind,
  string
>();

export function getRegionOutlineUniformsShader(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  return /* glsl */ `
uniform vec2 gridSize;
uniform vec3 regionAColor;
uniform vec3 regionBColor;
${createRuleSplitSelectorUniforms(selectorKind)}
`;
}

export function getRegionOutlineFunctionsShader(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  return /* glsl */ `
${createRuleSplitContinuousSelectorFunctions(selectorKind)}

float regionOutlineDistancePerPixel(float distanceField) {
  return max(
    length(vec2(dFdx(distanceField), dFdy(distanceField))),
    0.000001
  );
}

float regionOutlineBand(
  float distanceToEdge,
  float distancePerPixel,
  float widthPixels
) {
  float safeDistancePerPixel = max(distancePerPixel, 0.000001);
  float innerEdge = max(0.0, widthPixels - 0.7) * safeDistancePerPixel;
  float outerEdge = (widthPixels + 0.7) * safeDistancePerPixel;

  return 1.0 - smoothstep(innerEdge, outerEdge, distanceToEdge);
}

vec4 regionOutlineForUv(vec2 regionUv) {
  float signedDistance = ruleSplitContinuousSignedDistanceForUv(regionUv);
  float separatorPixel = regionOutlineDistancePerPixel(signedDistance);
  float outerDistance = min(
    min(regionUv.x, 1.0 - regionUv.x),
    min(regionUv.y, 1.0 - regionUv.y)
  );
  float outerPixel = regionOutlineDistancePerPixel(outerDistance);

  float separatorStroke = regionOutlineBand(
    abs(signedDistance),
    separatorPixel,
    1.25
  );
  float outerStroke = regionOutlineBand(outerDistance, outerPixel, 1.25);
  float separatorCasing = regionOutlineBand(
    abs(signedDistance),
    separatorPixel,
    2.1
  );
  float outerCasing = regionOutlineBand(outerDistance, outerPixel, 2.1);
  float stroke = max(separatorStroke, outerStroke);
  float casing = max(separatorCasing, outerCasing);
  float regionBlend = smoothstep(
    -0.35 * separatorPixel,
    0.35 * separatorPixel,
    signedDistance
  );
  vec3 regionColor = mix(regionAColor, regionBColor, regionBlend);
  float casingOnly = max(0.0, casing - stroke);
  float borderOpacity = max(stroke * 0.98, casingOnly * 0.72);
  vec3 borderColor = mix(vec3(0.008), regionColor, stroke);
  float fillOpacity = 0.16;
  float opacity = borderOpacity + fillOpacity * (1.0 - borderOpacity);
  vec3 overlayColor = (
    borderColor * borderOpacity +
    regionColor * fillOpacity * (1.0 - borderOpacity)
  ) / max(opacity, 0.000001);

  return vec4(overlayColor, opacity);
}
`;
}

export function getRegionOutlineFragmentShader(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  const cachedShader = regionOutlineFragmentShaderCache.get(selectorKind);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = /* glsl */ `
precision highp float;

uniform vec2 fittedScale;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform float useViewportTransform;
${getRegionOutlineUniformsShader(selectorKind)}

varying vec2 vUv;

${getRegionOutlineFunctionsShader(selectorKind)}

void main() {
  vec2 offset = (vec2(1.0) - fittedScale) * 0.5;
  vec2 fittedUv = (vUv - offset) / fittedScale;

  if (
    fittedUv.x < 0.0 ||
    fittedUv.x > 1.0 ||
    fittedUv.y < 0.0 ||
    fittedUv.y > 1.0
  ) {
    discard;
  }

  vec2 viewportUv = viewportOrigin + fittedUv / viewportZoom;
  vec2 regionUv = mix(fittedUv, viewportUv, useViewportTransform);
  vec4 outline = regionOutlineForUv(regionUv);

  if (outline.a <= 0.001) {
    discard;
  }

  gl_FragColor = outline;
}
`;

  regionOutlineFragmentShaderCache.set(selectorKind, shader);

  return shader;
}

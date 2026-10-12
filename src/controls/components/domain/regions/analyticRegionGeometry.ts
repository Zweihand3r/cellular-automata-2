import {
  createRuleSplitAnalyticAreaSelector,
  createRuleSplitAnalyticBandSelector,
  createRuleSplitAnalyticLineSelector,
  createRuleSplitAnalyticRingsSelector,
  createRuleSplitAnalyticSpiralSelector,
  createRuleSplitAnalyticSpokesSelector,
  createRuleSplitAnalyticWaveSelector,
  type RuleSplitAnalyticAreaSelector,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';

const GEOMETRY_EPSILON = 0.000001;

export type AnalyticRegionGridDimensions = {
  columns: number;
  rows: number;
};

export function centerAnalyticRegionSelector(
  selector: RuleSplitSelector,
): RuleSplitSelector {
  switch (selector.layout) {
    case 'line':
      return createRuleSplitAnalyticLineSelector({
        ...selector,
        position: 0,
      });
    case 'band':
      return createRuleSplitAnalyticBandSelector({
        ...selector,
        position: 0,
      });
    case 'wave':
      return createRuleSplitAnalyticWaveSelector({
        ...selector,
        position: 0,
      });
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      return createRuleSplitAnalyticAreaSelector({
        ...selector,
        centerX: 0.5,
        centerY: 0.5,
      });
    case 'rings':
      return createRuleSplitAnalyticRingsSelector({
        ...selector,
        centerX: 0.5,
        centerY: 0.5,
      });
    case 'spokes':
      return createRuleSplitAnalyticSpokesSelector({
        ...selector,
        centerX: 0.5,
        centerY: 0.5,
      });
    case 'spiral':
      return createRuleSplitAnalyticSpiralSelector({
        ...selector,
        centerX: 0.5,
        centerY: 0.5,
      });
    case 'clustered-noise':
    case 'marble':
    case 'cracks':
      return selector;
  }
}

export function isAnalyticRegionSelectorCentered(
  selector: RuleSplitSelector,
) {
  switch (selector.layout) {
    case 'line':
    case 'band':
    case 'wave':
      return approximatelyEqual(selector.position, 0);
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
    case 'rings':
    case 'spokes':
    case 'spiral':
      return approximatelyEqual(selector.centerX, 0.5)
        && approximatelyEqual(selector.centerY, 0.5);
    case 'clustered-noise':
    case 'marble':
    case 'cracks':
      return true;
  }
}

export function canCenterAnalyticRegionSelector(selector: RuleSplitSelector) {
  return selector.layout !== 'clustered-noise'
    && selector.layout !== 'marble'
    && selector.layout !== 'cracks';
}

export function isAnalyticRegionAreaSelector(
  selector: RuleSplitSelector,
): selector is RuleSplitAnalyticAreaSelector {
  return selector.layout === 'ellipse'
    || selector.layout === 'rectangle'
    || selector.layout === 'diamond';
}

export function equalizeAnalyticRegionArea(
  selector: RuleSplitAnalyticAreaSelector,
  dimensions: AnalyticRegionGridDimensions,
) {
  const columns = normalizeGridDimension(dimensions.columns);
  const rows = normalizeGridDimension(dimensions.rows);
  const equalCellSpan = Math.min(
    selector.width * columns,
    selector.height * rows,
  );

  return createRuleSplitAnalyticAreaSelector({
    ...selector,
    width: equalCellSpan / columns,
    height: equalCellSpan / rows,
  });
}

export function hasEqualAnalyticRegionAreaSides(
  selector: RuleSplitAnalyticAreaSelector,
  dimensions: AnalyticRegionGridDimensions,
) {
  const columns = normalizeGridDimension(dimensions.columns);
  const rows = normalizeGridDimension(dimensions.rows);

  return approximatelyEqual(
    selector.width * columns,
    selector.height * rows,
  );
}

export function fitAnalyticRegionArea(
  selector: RuleSplitAnalyticAreaSelector,
) {
  const scale = Math.max(selector.width, selector.height);

  return createRuleSplitAnalyticAreaSelector({
    ...selector,
    centerX: 0.5,
    centerY: 0.5,
    width: selector.width / scale,
    height: selector.height / scale,
  });
}

export function isAnalyticRegionAreaFitted(
  selector: RuleSplitAnalyticAreaSelector,
) {
  return isAnalyticRegionSelectorCentered(selector)
    && approximatelyEqual(Math.max(selector.width, selector.height), 1);
}

export function getAnalyticRegionAreaScalePercent(
  selector: RuleSplitAnalyticAreaSelector,
) {
  return Math.max(selector.width, selector.height) * 100;
}

export function scaleAnalyticRegionArea(
  selector: RuleSplitAnalyticAreaSelector,
  scalePercent: number,
) {
  const currentScale = Math.max(selector.width, selector.height);
  const nextScale = scalePercent / 100;
  const scaleFactor = nextScale / currentScale;

  return createRuleSplitAnalyticAreaSelector({
    ...selector,
    width: selector.width * scaleFactor,
    height: selector.height * scaleFactor,
  });
}

function normalizeGridDimension(value: number) {
  return Number.isFinite(value) ? Math.max(1, value) : 1;
}

function approximatelyEqual(first: number, second: number) {
  return Math.abs(first - second) <= GEOMETRY_EPSILON;
}

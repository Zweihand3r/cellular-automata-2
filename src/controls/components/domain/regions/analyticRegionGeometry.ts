import {
  createRuleSplitAnalyticAreaSelector,
  createRuleSplitAnalyticBandSelector,
  createRuleSplitAnalyticLineSelector,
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
  if (selector.shape === 'line') {
    return createRuleSplitAnalyticLineSelector({
      ...selector,
      position: 0,
    });
  }

  if (selector.shape === 'band') {
    return createRuleSplitAnalyticBandSelector({
      ...selector,
      position: 0,
    });
  }

  return createRuleSplitAnalyticAreaSelector({
    ...selector,
    centerX: 0.5,
    centerY: 0.5,
  });
}

export function isAnalyticRegionSelectorCentered(
  selector: RuleSplitSelector,
) {
  if (selector.shape === 'line' || selector.shape === 'band') {
    return approximatelyEqual(selector.position, 0);
  }

  return approximatelyEqual(selector.centerX, 0.5)
    && approximatelyEqual(selector.centerY, 0.5);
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

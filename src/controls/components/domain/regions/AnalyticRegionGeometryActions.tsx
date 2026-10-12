import type { RuleSplitSelector } from '../../../../simulation/rules/ruleSplit';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';
import {
  canCenterAnalyticRegionSelector,
  centerAnalyticRegionSelector,
  equalizeAnalyticRegionArea,
  fitAnalyticRegionArea,
  hasEqualAnalyticRegionAreaSides,
  isAnalyticRegionAreaSelector,
  isAnalyticRegionAreaFitted,
  isAnalyticRegionSelectorCentered,
  type AnalyticRegionGridDimensions,
} from './analyticRegionGeometry';

export function AnalyticRegionGeometryActions({
  dimensions,
  onChange,
  selector,
}: {
  dimensions: AnalyticRegionGridDimensions;
  onChange: (selector: RuleSplitSelector) => void;
  selector: RuleSplitSelector;
}) {
  const canCenter = canCenterAnalyticRegionSelector(selector);
  const isArea = isAnalyticRegionAreaSelector(selector);

  if (!canCenter && !isArea) {
    return null;
  }

  return (
    <ControlFieldRow label="Geometry">
      <InlineActionGroup ariaLabel="Region geometry actions">
        {canCenter && (
          <InlineActionButton
            aria-label="Center region geometry"
            disabled={isAnalyticRegionSelectorCentered(selector)}
            onClick={() => onChange(centerAnalyticRegionSelector(selector))}
          >
            Center
          </InlineActionButton>
        )}
        {isArea && (
          <>
            <InlineActionButton
              aria-label="Equalize region dimensions in grid cells"
              disabled={hasEqualAnalyticRegionAreaSides(selector, dimensions)}
              onClick={() => onChange(
                equalizeAnalyticRegionArea(selector, dimensions),
              )}
            >
              Equalize
            </InlineActionButton>
            <InlineActionButton
              aria-label="Fit region geometry to grid"
              disabled={isAnalyticRegionAreaFitted(selector)}
              onClick={() => onChange(fitAnalyticRegionArea(selector))}
            >
              Fit
            </InlineActionButton>
          </>
        )}
      </InlineActionGroup>
    </ControlFieldRow>
  );
}

import { Brush, Radius, Spline, Waves } from 'lucide-react';
import { BRUSH_TIP_OPTIONS } from '../../constants/brushOptions';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import {
  applyPatternTransformOperation,
  getFixedPatternFootprint,
  type PatternTransformOperation,
} from '../../simulation/patterns/fixedPattern';
import type { BrushShape } from '../../simulation/brush/brushTypes';
import {
  activateFixedBrushPatternWithRulePolicy,
  applyCurrentBrushPatternRulePolicy,
  selectFixedBrushPatternWithRulePolicy,
} from '../../state/patternSeedActions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { ControlSummaryDetail } from '../components/layout/ControlSummary';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { BrushStampControls } from '../components/domain/brush/BrushStampControls';
import { FixedPatternSummary } from '../components/domain/patterns/FixedPatternSummary';
import { NavigationButton } from '../components/ui/NavigationButton';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { ToolbarPopoverButton } from '../components/ui/ToolbarPopoverButton';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import './BrushSection.css';

export type BrushSectionProps = {
  onBrushDesignerOpen: () => void;
  onPatternCatalogueOpen: () => void;
};

export function BrushSection({
  onBrushDesignerOpen,
  onPatternCatalogueOpen,
}: BrushSectionProps) {
  const brushEnabled = useInstrumentStore((state) => state.activeCanvasTool === 'brush');
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const brushSizeOverride = useInstrumentStore((state) => state.brushSizeOverride);
  const fixedBrushPattern = useInstrumentStore((state) => state.fixedBrushPattern);
  const setFixedBrushPattern = useInstrumentStore((state) => state.setFixedBrushPattern);
  const setBrushApplicationMode = useInstrumentStore((state) => state.setBrushApplicationMode);
  const setBrushShape = useInstrumentStore((state) => state.setBrushShape);
  const setPreviewVisible = useInstrumentStore((state) => state.setPreviewVisible);
  const toggleCanvasTool = useInstrumentStore((state) => state.toggleCanvasTool);
  const setBrushSize = useInstrumentStore((state) => state.setBrushSize);
  const activateProceduralBrush = useInstrumentStore((state) => state.useCustomBrush);
  const isPatternBrush = brushShape === 'pattern';
  const patternFootprint = getFixedPatternFootprint(fixedBrushPattern);

  const handleTipChange = (nextTip: BrushShape) => {
    if (nextTip === 'custom') {
      activateProceduralBrush();
      return;
    }

    if (nextTip === 'pattern') {
      activateFixedBrushPatternWithRulePolicy();
      return;
    }

    setBrushShape(nextTip);
  };
  const handlePatternTransform = (operation: PatternTransformOperation) => {
    setFixedBrushPattern({
      ...fixedBrushPattern,
      transform: applyPatternTransformOperation(
        fixedBrushPattern.transform,
        operation,
      ),
    });
  };

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'brush-tip',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Brush tip"
              maxWidth={72}
              options={BRUSH_TIP_OPTIONS}
              value={brushShape}
              onChange={(nextTip) => handleTipChange(nextTip as BrushShape)}
            />
          ),
        },
        {
          icon: Brush,
          label: 'Enable brush',
          pressed: brushEnabled,
          pressedLabel: 'Disable brush',
          visibility: 'collapsed',
          onToggle: () => toggleCanvasTool('brush'),
        },
        {
          icon: Spline,
          label: 'Use continuous brush application',
          pressed: brushApplicationMode === 'continuous',
          pressedIcon: Waves,
          pressedLabel: 'Use stroke brush application',
          visibility: 'collapsed',
          onToggle: () => setBrushApplicationMode(
            brushApplicationMode === 'continuous'
              ? 'stroke'
              : 'continuous',
          ),
        },
        {
          id: 'brush-size',
          visibility: 'collapsed',
          content: (
            isPatternBrush ? (
              <ToolbarPopoverButton
                icon={Radius}
                label={`View pattern bounds, ${patternFootprint.width} by ${patternFootprint.height} cells`}
                popoverClassName="brush-toolbar-bounds-popover"
                popoverLabel="Pattern bounds"
              >
                <ControlFieldRow label="Bounds">
                  <ControlSummaryDetail>
                    {patternFootprint.width} × {patternFootprint.height} cells
                  </ControlSummaryDetail>
                </ControlFieldRow>
              </ToolbarPopoverButton>
            ) : (
              <ToolbarSliderPopover
                ariaValueText={`${brushSize} cells`}
                icon={Radius}
                label={`Adjust brush size, ${brushSize} cells`}
                max={MAX_BRUSH_SIZE_CELLS}
                min={1}
                output={`${brushSize} cells`}
                popoverLabel="Brush size"
                value={brushSize}
                onChange={setBrushSize}
              />
            )
          ),
        },
      ]}
      sectionId="brush"
      titleContextAction={{
        label: 'Open brush designer',
        onClick: onBrushDesignerOpen,
      }}
      title="Brush"
    >
      <Switch
        checked={brushEnabled}
        label="Enabled"
        onChange={() => toggleCanvasTool('brush')}
      />

      <Switch
        checked={previewVisible}
        label="Show brush cursor"
        onChange={setPreviewVisible}
      />

      <Switch
        checked={brushApplicationMode === 'continuous'}
        label="Continuous application"
        onChange={(continuous) => setBrushApplicationMode(
          continuous ? 'continuous' : 'stroke',
        )}
      />

      {isPatternBrush ? (
        <ControlFieldRow label="Bounds">
          <ControlSummaryDetail>
            {patternFootprint.width} × {patternFootprint.height} cells
          </ControlSummaryDetail>
        </ControlFieldRow>
      ) : (
        <ControlRow as="label">
          <span>Size</span>
          <Slider
            min="1"
            max={MAX_BRUSH_SIZE_CELLS}
            step="1"
            value={brushSize}
            onChange={(event) => setBrushSize(Number(event.currentTarget.value))}
          />
          <output>
            {brushSize} cells
            {brushSizeOverride !== null ? ` (${brushSizeOverride} override)` : ''}
          </output>
        </ControlRow>
      )}

      <BrushStampControls />

      <div className="brush-tip-row">
        <ControlFieldRow label="Tip">
          <Select
            ariaLabel="Brush tip"
            value={brushShape}
            options={BRUSH_TIP_OPTIONS}
            onChange={(nextTip) => handleTipChange(nextTip as BrushShape)}
          />
        </ControlFieldRow>

        <NavigationButton onClick={onBrushDesignerOpen}>
          Designer
        </NavigationButton>
      </div>

      {isPatternBrush && (
        <FixedPatternSummary
          detail="category"
          selection={fixedBrushPattern}
          rulePolicyLabel="Apply pattern rule on selection"
          onPatternCatalogueOpen={onPatternCatalogueOpen}
          onPatternSelect={selectFixedBrushPatternWithRulePolicy}
          onTransform={handlePatternTransform}
          onRulePolicyChange={(policy) => {
            if (policy === 'documented') {
              applyCurrentBrushPatternRulePolicy();
            }
          }}
        />
      )}
    </CollapsibleSection>
  );
}

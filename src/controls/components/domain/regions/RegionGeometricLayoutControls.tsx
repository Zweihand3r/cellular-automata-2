import {
  createRuleSplitAnalyticAreaSelector,
  createRuleSplitAnalyticBandSelector,
  createRuleSplitAnalyticLineSelector,
  createRuleSplitAnalyticWaveSelector,
  RULE_SPLIT_LAYOUT_SIZE_MAX,
  RULE_SPLIT_LAYOUT_SIZE_MIN,
  RULE_SPLIT_WAVE_AMPLITUDE_MAX,
  RULE_SPLIT_WAVE_AMPLITUDE_MIN,
  RULE_SPLIT_WAVE_UNEVENNESS_MAX,
  RULE_SPLIT_WAVE_UNEVENNESS_MIN,
  type RuleSplitAnalyticAreaSelector,
  type RuleSplitAnalyticBandSelector,
  type RuleSplitAnalyticLineSelector,
  type RuleSplitAnalyticWaveSelector,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import {
  getAnalyticRegionAreaScalePercent,
  scaleAnalyticRegionArea,
} from './analyticRegionGeometry';
import {
  CenterControls,
  DegreeSlider,
  LinePlacementControls,
  PatternAspectControls,
  PercentSlider,
} from './RegionLayoutFields';

type RegionLayoutControlProps<TSelector extends RuleSplitSelector> = {
  selector: TSelector;
  onChange: (selector: RuleSplitSelector) => void;
};

export function LineRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticLineSelector>) {
  return (
    <LinePlacementControls
      angleDegrees={selector.angleDegrees}
      position={selector.position}
      onAngleChange={(angleDegrees) => {
        onChange(createRuleSplitAnalyticLineSelector({
          ...selector,
          angleDegrees,
        }));
      }}
      onPositionChange={(position) => {
        onChange(createRuleSplitAnalyticLineSelector({
          ...selector,
          position,
        }));
      }}
    />
  );
}

export function BandRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticBandSelector>) {
  return (
    <>
      <LinePlacementControls
        angleDegrees={selector.angleDegrees}
        position={selector.position}
        onAngleChange={(angleDegrees) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            angleDegrees,
          }));
        }}
        onPositionChange={(position) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            position,
          }));
        }}
      />
      <PercentSlider
        label="Width"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.width * 100}
        onChange={(width) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            width: width / 100,
          }));
        }}
      />
    </>
  );
}

export function WaveRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticWaveSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticWaveSelector>,
  ) => {
    onChange(createRuleSplitAnalyticWaveSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <LinePlacementControls
        angleDegrees={selector.angleDegrees}
        position={selector.position}
        onAngleChange={(angleDegrees) => setSelectorValue({ angleDegrees })}
        onPositionChange={(position) => setSelectorValue({ position })}
      />
      <PatternAspectControls
        aspect={selector.aspect}
        onChange={(aspect) => setSelectorValue({ aspect })}
      />
      <PercentSlider
        label="Amplitude"
        max={RULE_SPLIT_WAVE_AMPLITUDE_MAX * 100}
        min={RULE_SPLIT_WAVE_AMPLITUDE_MIN * 100}
        value={selector.amplitude * 100}
        onChange={(amplitude) => setSelectorValue({
          amplitude: amplitude / 100,
        })}
      />
      <PercentSlider
        label="Wavelength"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.wavelength * 100}
        onChange={(wavelength) => setSelectorValue({
          wavelength: wavelength / 100,
        })}
      />
      <PercentSlider
        label="Unevenness"
        max={RULE_SPLIT_WAVE_UNEVENNESS_MAX * 100}
        min={RULE_SPLIT_WAVE_UNEVENNESS_MIN * 100}
        value={selector.unevenness * 100}
        onChange={(unevenness) => setSelectorValue({
          unevenness: unevenness / 100,
        })}
      />
      <DegreeSlider
        label="Phase Offset"
        value={selector.phaseDegrees}
        onChange={(phaseDegrees) => setSelectorValue({ phaseDegrees })}
      />
    </>
  );
}

export function AreaRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticAreaSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticAreaSelector>,
  ) => {
    onChange(createRuleSplitAnalyticAreaSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <PercentSlider
        label="Scale"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={getAnalyticRegionAreaScalePercent(selector)}
        onChange={(scalePercent) => {
          onChange(scaleAnalyticRegionArea(selector, scalePercent));
        }}
      />
      <CenterControls
        centerX={selector.centerX}
        centerY={selector.centerY}
        onCenterXChange={(centerX) => setSelectorValue({ centerX })}
        onCenterYChange={(centerY) => setSelectorValue({ centerY })}
      />
      <PercentSlider
        label="Width"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.width * 100}
        onChange={(width) => setSelectorValue({ width: width / 100 })}
      />
      <PercentSlider
        label="Height"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.height * 100}
        onChange={(height) => setSelectorValue({ height: height / 100 })}
      />
    </>
  );
}

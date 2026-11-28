import {
  createRuleSplitAnalyticBandsSelector,
  createRuleSplitAnalyticCracksSelector,
  createRuleSplitAnalyticClusteredNoiseSelector,
  createRuleSplitAnalyticMarbleSelector,
  createRuleSplitAnalyticRingsSelector,
  createRuleSplitAnalyticSpokesSelector,
  RULE_SPLIT_CRACK_IRREGULARITY_MAX,
  RULE_SPLIT_CRACK_IRREGULARITY_MIN,
  RULE_SPLIT_CRACK_THICKNESS_MAX,
  RULE_SPLIT_CRACK_THICKNESS_MIN,
  RULE_SPLIT_LAYOUT_SIZE_MAX,
  RULE_SPLIT_LAYOUT_SIZE_MIN,
  RULE_SPLIT_MARBLE_WARP_MAX,
  RULE_SPLIT_MARBLE_WARP_MIN,
  RULE_SPLIT_ORGANIC_DENSITY_MAX,
  RULE_SPLIT_ORGANIC_DENSITY_MIN,
  RULE_SPLIT_ORGANIC_DETAIL_MAX,
  RULE_SPLIT_ORGANIC_DETAIL_MIN,
  RULE_SPLIT_ORGANIC_SCALE_MAX,
  RULE_SPLIT_ORGANIC_SCALE_MIN,
  RULE_SPLIT_ORGANIC_SEED_MAX,
  RULE_SPLIT_ORGANIC_SEED_MIN,
  RULE_SPLIT_SPIRAL_TWIST_MAX,
  RULE_SPLIT_SPIRAL_TWIST_MIN,
  RULE_SPLIT_SPOKE_COUNT_MAX,
  RULE_SPLIT_SPOKE_COUNT_MIN,
  RULE_SPLIT_THICKNESS_MAX,
  RULE_SPLIT_THICKNESS_MIN,
  type RuleSplitAnalyticBandsSelector,
  type RuleSplitAnalyticCracksSelector,
  type RuleSplitAnalyticClusteredNoiseSelector,
  type RuleSplitAnalyticMarbleSelector,
  type RuleSplitAnalyticRingsSelector,
  type RuleSplitAnalyticSpokesSelector,
  type RuleSplitPatternAspect,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import {
  AngleControls,
  CenterControls,
  DegreeSlider,
  NumberSlider,
  PatternAspectControls,
  PercentSlider,
  RingShapeControls,
} from './RegionLayoutFields';

type RegionLayoutControlProps<TSelector extends RuleSplitSelector> = {
  selector: TSelector;
  onChange: (selector: RuleSplitSelector) => void;
};

type OrganicSharedValues = {
  aspect: RuleSplitPatternAspect;
  scale: number;
  seedValue: number;
};

export function RingsRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticRingsSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticRingsSelector>,
  ) => {
    onChange(createRuleSplitAnalyticRingsSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <RingShapeControls
        shape={selector.shape}
        onChange={(shape) => setSelectorValue({ shape })}
      />
      <CenterControls
        centerX={selector.centerX}
        centerY={selector.centerY}
        onCenterXChange={(centerX) => setSelectorValue({ centerX })}
        onCenterYChange={(centerY) => setSelectorValue({ centerY })}
      />
      <PatternAspectControls
        aspect={selector.aspect}
        onChange={(aspect) => setSelectorValue({ aspect })}
      />
      <PercentSlider
        label="Spacing"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.spacing * 100}
        onChange={(spacing) => setSelectorValue({ spacing: spacing / 100 })}
      />
      <PercentSlider
        label="Thickness"
        max={RULE_SPLIT_THICKNESS_MAX * 100}
        min={RULE_SPLIT_THICKNESS_MIN * 100}
        value={selector.thickness * 100}
        onChange={(thickness) => setSelectorValue({
          thickness: thickness / 100,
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

export function BandsRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticBandsSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticBandsSelector>,
  ) => {
    onChange(createRuleSplitAnalyticBandsSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <AngleControls
        angleDegrees={selector.angleDegrees}
        onChange={(angleDegrees) => setSelectorValue({ angleDegrees })}
      />
      <CenterControls
        centerX={selector.centerX}
        centerY={selector.centerY}
        onCenterXChange={(centerX) => setSelectorValue({ centerX })}
        onCenterYChange={(centerY) => setSelectorValue({ centerY })}
      />
      <PatternAspectControls
        aspect={selector.aspect}
        onChange={(aspect) => setSelectorValue({ aspect })}
      />
      <PercentSlider
        label="Spacing"
        max={RULE_SPLIT_LAYOUT_SIZE_MAX * 100}
        min={RULE_SPLIT_LAYOUT_SIZE_MIN * 100}
        value={selector.spacing * 100}
        onChange={(spacing) => setSelectorValue({ spacing: spacing / 100 })}
      />
      <PercentSlider
        label="Thickness"
        max={RULE_SPLIT_THICKNESS_MAX * 100}
        min={RULE_SPLIT_THICKNESS_MIN * 100}
        value={selector.thickness * 100}
        onChange={(thickness) => setSelectorValue({
          thickness: thickness / 100,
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

export function SpokesRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticSpokesSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticSpokesSelector>,
  ) => {
    onChange(createRuleSplitAnalyticSpokesSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <CenterControls
        centerX={selector.centerX}
        centerY={selector.centerY}
        onCenterXChange={(centerX) => setSelectorValue({ centerX })}
        onCenterYChange={(centerY) => setSelectorValue({ centerY })}
      />
      <PatternAspectControls
        aspect={selector.aspect}
        onChange={(aspect) => setSelectorValue({ aspect })}
      />
      <NumberSlider
        label="Spokes"
        max={RULE_SPLIT_SPOKE_COUNT_MAX}
        min={RULE_SPLIT_SPOKE_COUNT_MIN}
        step={1}
        value={selector.count}
        onChange={(count) => setSelectorValue({ count })}
      />
      <DegreeSlider
        label="Rotation"
        value={selector.rotationDegrees}
        onChange={(rotationDegrees) => setSelectorValue({ rotationDegrees })}
      />
      <NumberSlider
        label="Twist"
        max={RULE_SPLIT_SPIRAL_TWIST_MAX}
        min={RULE_SPLIT_SPIRAL_TWIST_MIN}
        step={0.25}
        suffix=" turns"
        value={selector.twist}
        onChange={(twist) => setSelectorValue({ twist })}
      />
      <PercentSlider
        label="Thickness"
        max={RULE_SPLIT_THICKNESS_MAX * 100}
        min={RULE_SPLIT_THICKNESS_MIN * 100}
        value={selector.thickness * 100}
        onChange={(thickness) => setSelectorValue({
          thickness: thickness / 100,
        })}
      />
    </>
  );
}

export function ClusteredNoiseRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticClusteredNoiseSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticClusteredNoiseSelector>,
  ) => {
    onChange(createRuleSplitAnalyticClusteredNoiseSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <OrganicSharedControls
        values={selector}
        onChange={setSelectorValue}
      />
      <OrganicDensityControl
        density={selector.density}
        onChange={(density) => setSelectorValue({ density })}
      />
      <PercentSlider
        label="Detail"
        max={RULE_SPLIT_ORGANIC_DETAIL_MAX * 100}
        min={RULE_SPLIT_ORGANIC_DETAIL_MIN * 100}
        value={selector.detail * 100}
        onChange={(detail) => setSelectorValue({ detail: detail / 100 })}
      />
    </>
  );
}

export function MarbleRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticMarbleSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticMarbleSelector>,
  ) => {
    onChange(createRuleSplitAnalyticMarbleSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <OrganicSharedControls
        values={selector}
        onChange={setSelectorValue}
      />
      <OrganicDensityControl
        density={selector.density}
        onChange={(density) => setSelectorValue({ density })}
      />
      <PercentSlider
        label="Detail"
        max={RULE_SPLIT_ORGANIC_DETAIL_MAX * 100}
        min={RULE_SPLIT_ORGANIC_DETAIL_MIN * 100}
        value={selector.detail * 100}
        onChange={(detail) => setSelectorValue({ detail: detail / 100 })}
      />
      <PercentSlider
        label="Warp"
        max={RULE_SPLIT_MARBLE_WARP_MAX * 100}
        min={RULE_SPLIT_MARBLE_WARP_MIN * 100}
        value={selector.warp * 100}
        onChange={(warp) => setSelectorValue({ warp: warp / 100 })}
      />
    </>
  );
}

export function CracksRegionControls({
  selector,
  onChange,
}: RegionLayoutControlProps<RuleSplitAnalyticCracksSelector>) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticCracksSelector>,
  ) => {
    onChange(createRuleSplitAnalyticCracksSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <OrganicSharedControls
        values={selector}
        onChange={setSelectorValue}
      />
      <PercentSlider
        label="Thickness"
        max={RULE_SPLIT_CRACK_THICKNESS_MAX * 100}
        min={RULE_SPLIT_CRACK_THICKNESS_MIN * 100}
        value={selector.thickness * 100}
        onChange={(thickness) => setSelectorValue({
          thickness: thickness / 100,
        })}
      />
      <PercentSlider
        label="Irregularity"
        max={RULE_SPLIT_CRACK_IRREGULARITY_MAX * 100}
        min={RULE_SPLIT_CRACK_IRREGULARITY_MIN * 100}
        value={selector.irregularity * 100}
        onChange={(irregularity) => setSelectorValue({
          irregularity: irregularity / 100,
        })}
      />
    </>
  );
}

function OrganicSharedControls({
  values,
  onChange,
}: {
  values: OrganicSharedValues;
  onChange: (values: Partial<OrganicSharedValues>) => void;
}) {
  return (
    <>
      <PatternAspectControls
        aspect={values.aspect}
        onChange={(aspect) => onChange({ aspect })}
      />
      <NumberSlider
        label="Seed value"
        max={RULE_SPLIT_ORGANIC_SEED_MAX}
        min={RULE_SPLIT_ORGANIC_SEED_MIN}
        step={1}
        value={values.seedValue}
        onChange={(seedValue) => onChange({ seedValue })}
      />
      <PercentSlider
        label="Scale"
        max={RULE_SPLIT_ORGANIC_SCALE_MAX * 100}
        min={RULE_SPLIT_ORGANIC_SCALE_MIN * 100}
        value={values.scale * 100}
        onChange={(scale) => onChange({ scale: scale / 100 })}
      />
    </>
  );
}

function OrganicDensityControl({
  density,
  onChange,
}: {
  density: number;
  onChange: (density: number) => void;
}) {
  return (
    <PercentSlider
      label="Density"
      max={RULE_SPLIT_ORGANIC_DENSITY_MAX * 100}
      min={RULE_SPLIT_ORGANIC_DENSITY_MIN * 100}
      value={density * 100}
      onChange={(value) => onChange(value / 100)}
    />
  );
}

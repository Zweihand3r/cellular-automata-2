import type {
  SeedRegion,
  VolumeSeedRegion,
} from '../../../../simulation/seeding/seedTypes';
import { Button } from '../../ui/Button';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import {
  createFullRegion,
  createProportionalRegion,
  equalizeRegion,
  getRegionAspect,
  getRegionAxes,
  getRegionScalePercent,
  isMaximumRegion,
  regionHasEqualSides,
  type RegionDimensions,
} from './seedRegionGeometry';
import './SeedRegionShortcutControls.css';

export function SeedRegionShortcutControls({
  dimensions,
  onChange,
  region,
  variant = 'default',
}: {
  dimensions: RegionDimensions;
  onChange: (region: SeedRegion | VolumeSeedRegion) => void;
  region: SeedRegion | VolumeSeedRegion;
  variant?: 'default' | 'toolbar-header';
}) {
  const keyedRegion = region as VolumeSeedRegion;
  const axes = getRegionAxes(dimensions);
  const aspect = getRegionAspect(axes, dimensions, keyedRegion);
  const isFull = isMaximumRegion(
    axes,
    dimensions,
    keyedRegion,
    aspect,
  );
  const scale = getRegionScalePercent(
    axes,
    dimensions,
    keyedRegion,
    aspect,
  );
  const effectiveAspect = aspect ?? 'fit';
  const effectiveSize = isFull ? 'full' : 'inset';
  const isVolume = dimensions.depth !== undefined;
  const showsAspectSegment = !isVolume || variant === 'toolbar-header';
  const applyShortcut = (
    size: 'full' | 'inset',
    nextAspect: 'equal' | 'fit',
  ) => {
    const nextScale = size === 'full' ? 100 : scale === 100 ? 60 : scale;

    onChange(createProportionalRegion(
      region,
      axes,
      dimensions,
      nextAspect,
      nextScale,
    ));
  };
  const applySizeShortcut = (size: 'full' | 'inset') => {
    if (showsAspectSegment) {
      applyShortcut(size, effectiveAspect);
      return;
    }

    onChange(
      size === 'full'
        ? createFullRegion(region, dimensions)
        : createProportionalRegion(
            region,
            axes,
            dimensions,
            'equal',
            scale === 100 ? 60 : scale,
          ),
    );
  };

  return (
    <div className={`seed-region-shortcut-controls is-${variant}`}>
      <ButtonGroup ariaLabel="Seed area size" sizing="content">
        <ButtonGroupToggle
          pressed={isFull}
          onToggle={() => applySizeShortcut('full')}
        >
          Full
        </ButtonGroupToggle>
        <ButtonGroupToggle
          pressed={!isFull}
          onToggle={() => applySizeShortcut('inset')}
        >
          Inset
        </ButtonGroupToggle>
      </ButtonGroup>

      {showsAspectSegment ? (
        <ButtonGroup ariaLabel="Seed area aspect" sizing="content">
          <ButtonGroupToggle
            pressed={aspect === 'fit'}
            onToggle={() => applyShortcut(effectiveSize, 'fit')}
          >
            Fit
          </ButtonGroupToggle>
          <ButtonGroupToggle
            pressed={aspect === 'equal'}
            onToggle={() => applyShortcut(effectiveSize, 'equal')}
          >
            Equal
          </ButtonGroupToggle>
        </ButtonGroup>
      ) : (
        <Button
          aria-label="Equalize seed area dimensions"
          disabled={regionHasEqualSides(axes, keyedRegion)}
          onClick={() => onChange(equalizeRegion(region, axes))}
        >
          Equalize
        </Button>
      )}
    </div>
  );
}

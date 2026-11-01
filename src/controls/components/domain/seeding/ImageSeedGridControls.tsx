import { MINIMUM_GRID_CELLS } from '../../../../constants/defaults';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { getGridResolutionPresets } from '../grid/gridResolutionPresets';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Select } from '../../ui/select/Select';
import { getImageSeedGridSize } from './imageSeedGridSize';

const IMAGE_SIZE_OPTION_VALUE = -1;

export function ImageSeedGridControls() {
  const imageSeedAsset = useInstrumentStore((state) => state.imageSeedAsset);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const sceneForm = useInstrumentStore((state) => state.sceneForm);
  const gridResolutionMode = useInstrumentStore((state) => state.gridResolutionMode);
  const manualGridColumns = useInstrumentStore((state) => state.manualGridColumns);
  const manualGridRows = useInstrumentStore((state) => state.manualGridRows);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const setGridDimensions = useInstrumentStore((state) => state.setGridDimensions);
  const isAutoResolution = gridResolutionMode !== 'manual';
  const columns = isAutoResolution
    ? Math.max(MINIMUM_GRID_CELLS, gridMetrics.columns || gridMetrics.autoColumns)
    : manualGridColumns;
  const rows = isAutoResolution
    ? Math.max(MINIMUM_GRID_CELLS, gridMetrics.rows || gridMetrics.autoRows)
    : manualGridRows;
  const presets = getGridResolutionPresets(gridMetrics, displayMode, sceneForm);
  const selectedPreset = presets.find((preset) => (
    preset.columns === columns && preset.rows === rows
  ));
  const imageGridSize = imageSeedAsset
    ? getImageSeedGridSize(gridMetrics, imageSeedAsset.width, imageSeedAsset.height)
    : null;
  const imageSizeAdjusted = imageSeedAsset && imageGridSize && (
    imageGridSize.columns !== imageSeedAsset.width || imageGridSize.rows !== imageSeedAsset.height
  );
  const imageSizeSelected = imageGridSize
    && columns === imageGridSize.columns && rows === imageGridSize.rows;
  const options = [
    ...presets,
    {
      value: IMAGE_SIZE_OPTION_VALUE,
      label: imageGridSize
        ? `Image size — ${imageGridSize.columns} × ${imageGridSize.rows}${imageSizeAdjusted ? ' (adjusted)' : ''}`
        : 'Image size',
      disabled: !imageGridSize,
    },
  ];

  const applyResolution = (value: number) => {
    if (value === IMAGE_SIZE_OPTION_VALUE) {
      if (imageGridSize) setGridDimensions(imageGridSize.columns, imageGridSize.rows);
      return;
    }

    const preset = presets.find((option) => option.value === value);
    if (preset) setGridDimensions(preset.columns, preset.rows);
  };

  return (
    <ControlFieldRow label="Resolution">
      <Select
        ariaLabel="Image seed grid resolution"
        disabled={presets.length === 0 && !imageGridSize}
        options={options}
        title="Change the shared grid resolution in Manual mode"
        triggerLabel={`${columns} × ${rows}`}
        value={selectedPreset?.value ?? (imageSizeSelected ? IMAGE_SIZE_OPTION_VALUE : 0)}
        onChange={applyResolution}
      />
    </ControlFieldRow>
  );
}

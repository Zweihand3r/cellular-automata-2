import { ImagePlus } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { decodeImageSeedFile } from '../../simulation/seeding/imageSeedAsset';
import type {
  ImageSeedFit,
  ImageSeedInterpretation,
  ImageSeedMaskSource,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/ui/Button';
import { CellSizeControl } from '../components/domain/grid/CellSizeControl';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import './ImageSeedControls.css';

const IMAGE_INTERPRETATION_OPTIONS = [
  { label: 'Mask', value: 'binary' },
  { label: 'Tonal', value: 'brightness-age' },
  { label: 'Hue', value: 'hue' },
] as const;

const IMAGE_MASK_SOURCE_OPTIONS = [
  { label: 'Brightness', value: 'luminance' },
  { label: 'Transparency', value: 'alpha' },
] as const;

const IMAGE_FIT_OPTIONS = [
  { label: 'Contain', value: 'contain' },
  { label: 'Cover', value: 'cover' },
  { label: 'Stretch', value: 'stretch' },
] as const;

export type ImageSeedControlsProps = {
  liveApply: boolean;
  showCellSizeControl?: boolean;
};

export function ImageSeedControls({
  liveApply,
  showCellSizeControl = false,
}: ImageSeedControlsProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const imageSeedAsset = useInstrumentStore((state) => state.imageSeedAsset);
  const autoResolution = useInstrumentStore((state) => state.gridResolutionMode !== 'manual');
  const imageSeedFit = useInstrumentStore((state) => state.imageSeedFit);
  const imageSeedInterpretation = useInstrumentStore(
    (state) => state.imageSeedInterpretation,
  );
  const imageSeedMaskSource = useInstrumentStore(
    (state) => state.imageSeedMaskSource,
  );
  const imageSeedThreshold = useInstrumentStore(
    (state) => state.imageSeedThreshold,
  );
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const beginSeedParameterPreview = useInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endSeedParameterPreview = useInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );
  const setImageSeedAsset = useInstrumentStore(
    (state) => state.setImageSeedAsset,
  );
  const setImageSeedAssetPreview = useInstrumentStore(
    (state) => state.setImageSeedAssetPreview,
  );
  const setImageSeedFit = useInstrumentStore((state) => state.setImageSeedFit);
  const setImageSeedFitPreview = useInstrumentStore(
    (state) => state.setImageSeedFitPreview,
  );
  const setImageSeedInterpretation = useInstrumentStore(
    (state) => state.setImageSeedInterpretation,
  );
  const setImageSeedInterpretationPreview = useInstrumentStore(
    (state) => state.setImageSeedInterpretationPreview,
  );
  const setImageSeedMaskSource = useInstrumentStore(
    (state) => state.setImageSeedMaskSource,
  );
  const setImageSeedMaskSourcePreview = useInstrumentStore(
    (state) => state.setImageSeedMaskSourcePreview,
  );
  const setImageSeedInverted = useInstrumentStore(
    (state) => state.setImageSeedInverted,
  );
  const setImageSeedInvertedPreview = useInstrumentStore(
    (state) => state.setImageSeedInvertedPreview,
  );
  const setImageSeedThreshold = useInstrumentStore(
    (state) => state.setImageSeedThreshold,
  );
  const setImageSeedThresholdPreview = useInstrumentStore(
    (state) => state.setImageSeedThresholdPreview,
  );
  const updateFit = liveApply ? setImageSeedFit : setImageSeedFitPreview;
  const updateInterpretation = liveApply
    ? setImageSeedInterpretation
    : setImageSeedInterpretationPreview;
  const updateMaskSource = liveApply
    ? setImageSeedMaskSource
    : setImageSeedMaskSourcePreview;
  const updateInverted = liveApply
    ? setImageSeedInverted
    : setImageSeedInvertedPreview;
  const updateThreshold = liveApply
    ? setImageSeedThreshold
    : setImageSeedThresholdPreview;
  const thresholdPercent = Math.round(imageSeedThreshold * 100);
  const updateThresholdPercent = (value: number) => {
    updateThreshold(value / 100);
  };

  const finishLiveAdjustment = () => {
    if (liveApply) {
      endSeedParameterPreview();
    }
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';

    if (!file) {
      return;
    }

    setIsDecoding(true);
    setUploadError(null);

    try {
      const asset = await decodeImageSeedFile(file);

      if (liveApply) {
        setImageSeedAsset(asset);
      } else {
        setImageSeedAssetPreview(asset);
      }
    } catch {
      setUploadError('Unable to decode this image.');
    } finally {
      setIsDecoding(false);
    }
  };

  return (
    <div className="image-seed-controls">
      <input
        ref={inputRef}
        className="image-seed-file-input"
        accept="image/*"
        aria-label="Choose image seed"
        type="file"
        onChange={handleImageChange}
      />

      <ControlSummary
        detail={imageSeedAsset
          ? `${imageSeedAsset.fileName} · ${imageSeedAsset.width}×${imageSeedAsset.height}`
          : 'No image selected'}
        title="Image"
      >
        <Button
          disabled={isDecoding}
          icon={<ImagePlus size={16} strokeWidth={2.25} />}
          onClick={() => inputRef.current?.click()}
        >
          {isDecoding ? 'Loading' : imageSeedAsset ? 'Replace' : 'Choose'}
        </Button>
      </ControlSummary>

      {uploadError && (
        <p className="image-seed-error" role="alert">{uploadError}</p>
      )}

      <ControlFieldRow label="Stamp style">
        <Select
          ariaLabel="Image stamp style"
          options={IMAGE_INTERPRETATION_OPTIONS}
          value={imageSeedInterpretation}
          onChange={(value) =>
            updateInterpretation(value as ImageSeedInterpretation)}
        />
      </ControlFieldRow>

      <ControlFieldRow label="Shape from">
        <Select
          ariaLabel="Image seed shape source"
          options={IMAGE_MASK_SOURCE_OPTIONS}
          value={imageSeedMaskSource}
          onChange={(value) => updateMaskSource(value as ImageSeedMaskSource)}
        />
      </ControlFieldRow>

      <ControlFieldRow label="Fit">
        <Select
          ariaLabel="Image seed fit"
          options={IMAGE_FIT_OPTIONS}
          value={imageSeedFit}
          onChange={(value) => updateFit(value as ImageSeedFit)}
        />
      </ControlFieldRow>

      <ControlRow>
        <span>Threshold</span>
        <Slider
          aria-label="Image seed threshold"
          max="100"
          min="0"
          step="1"
          value={thresholdPercent}
          valueInput={{
            ariaLabel: 'Image seed threshold value',
            onBlur: finishLiveAdjustment,
            onChange: updateThresholdPercent,
          }}
          onBlur={finishLiveAdjustment}
          onPointerCancel={finishLiveAdjustment}
          onPointerDown={liveApply
            ? () => beginSeedParameterPreview()
            : undefined}
          onPointerUp={finishLiveAdjustment}
        />
      </ControlRow>

      {showCellSizeControl && autoResolution && (
        <CellSizeControl />
      )}

      <Switch
        checked={seedInverted}
        label="Invert seed"
        onChange={updateInverted}
      />
    </div>
  );
}

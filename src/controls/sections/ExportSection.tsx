import { Circle, ImageDown, Square } from 'lucide-react';
import { useMemo } from 'react';
import {
  IMAGE_EXPORT_FORMAT_OPTIONS,
  IMAGE_EXPORT_FORMATS,
  MAX_IMAGE_EXPORT_QUALITY,
  MAX_SELECTION_PIXELS_PER_CELL,
  MIN_IMAGE_EXPORT_QUALITY,
} from '../../constants/imageExport';
import {
  VIDEO_RECORDING_FORMAT_OPTIONS,
  VIDEO_RECORDING_FORMATS,
  VIDEO_RECORDING_QUALITY_OPTIONS,
  type VideoRecordingStatus,
} from '../../constants/videoRecording';
import {
  formatRecordingDuration,
  formatRecordingSize,
} from '../../simulation/export/canvasRecording';
import {
  getSelectionOutputSize,
  getSelectionPixelsPerCell,
  isGifSizeAllowed,
  isSelectionImageSizeAllowed,
  useCanvasExportStore,
  useCanvasRecordingProgress,
  type CanvasRecordingProgress,
} from '../../state/useCanvasExportStore';
import { getShortcutText } from '../../app/shortcuts/instrumentKeymap';
import { useGridSelectionStore } from '../../state/useGridSelectionStore';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary, ControlSummaryDetail } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { CompactNumericInput } from '../components/ui/CompactNumericInput';
import { Select } from '../components/ui/select/Select';
import { Switch } from '../components/ui/Switch';
import { Toggle } from '../components/ui/Toggle';
import './ExportSection.css';

type PixelSize = { width: number; height: number };

export function ExportSection() {
  const instrumentMode = useInstrumentModeStore((state) => state.instrumentMode);
  const flatView = useInstrumentStore((state) => state.displayMode === 'flat');
  const bounds = useGridSelectionStore((state) => state.bounds);
  const sourceMode = useCanvasExportStore((state) => state.instrumentMode);
  const size = useCanvasExportStore((state) => state.size);
  const selectionSize = useCanvasExportStore((state) => state.selectionSize);
  const area = useCanvasExportStore((state) => state.area);
  const setArea = useCanvasExportStore((state) => state.setArea);
  const isExporting = useCanvasExportStore((state) => state.isExporting);
  const format = useCanvasExportStore((state) => state.format);
  const quality = useCanvasExportStore((state) => state.quality);
  const supportedFormats = useCanvasExportStore((state) => state.supportedFormats);
  const setFormat = useCanvasExportStore((state) => state.setFormat);
  const setQuality = useCanvasExportStore((state) => state.setQuality);
  const saveImage = useCanvasExportStore((state) => state.saveImage);
  const videoFormat = useCanvasExportStore((state) => state.videoFormat);
  const videoQuality = useCanvasExportStore((state) => state.videoQuality);
  const supportedVideoFormats = useCanvasExportStore((state) => state.supportedVideoFormats);
  const scaleSetting = useCanvasExportStore((state) => state.selectionPixelsPerCell);
  const recordingStatus = useCanvasExportStore((state) => state.recordingStatus);
  const recordingArea = useCanvasExportStore((state) => state.recordingArea);
  const setVideoFormat = useCanvasExportStore((state) => state.setVideoFormat);
  const setVideoQuality = useCanvasExportStore((state) => state.setVideoQuality);
  const setSelectionPixelsPerCell = useCanvasExportStore((state) => state.setSelectionPixelsPerCell);
  const setSelectionScaleAuto = useCanvasExportStore((state) => state.setSelectionScaleAuto);
  const toggleRecording = useCanvasExportStore((state) => state.toggleRecording);
  const playOnRecord = useCanvasExportStore((state) => state.playOnRecord);
  const setPlayOnRecord = useCanvasExportStore((state) => state.setPlayOnRecord);
  const recordingProgress = useCanvasRecordingProgress();
  const formatOptions = useMemo(() => IMAGE_EXPORT_FORMAT_OPTIONS.filter(
    (option) => supportedFormats.includes(option.value),
  ), [supportedFormats]);
  const videoFormatOptions = useMemo(() => VIDEO_RECORDING_FORMAT_OPTIONS.filter(
    (option) => supportedVideoFormats.includes(option.value),
  ), [supportedVideoFormats]);

  const canvasReady = sourceMode === instrumentMode && size !== null;
  const canvasDetail = canvasReady ? formatPixels(size) : 'Preparing canvas…';
  // Selection capture exists only in Flat 2D; elsewhere Area has nothing to choose.
  const showArea = instrumentMode === '2d' && flatView;
  // A selection size exists only for a Flat 2D selection on the current canvas.
  const selectionReady = sourceMode === instrumentMode && selectionSize !== null && bounds !== null;
  const scaleAuto = scaleSetting === null;
  const pixelsPerCell = getSelectionPixelsPerCell(scaleSetting, bounds, selectionSize);
  const selectionOutput = bounds ? getSelectionOutputSize(bounds, pixelsPerCell) : null;
  const selectionImageAllowed = selectionOutput !== null && isSelectionImageSizeAllowed(selectionOutput);
  const gifAllowed = selectionOutput !== null && isGifSizeAllowed(selectionOutput);
  const imageReady = area === 'selection' ? selectionReady && selectionImageAllowed : canvasReady;
  const saveLabel = isExporting ? 'Saving image…'
    : `Save ${IMAGE_EXPORT_FORMATS[format].label}${area === 'selection' ? ' from selection' : ''}`;

  const isRecording = recordingStatus !== 'idle';
  // A GIF started from the selection menu shows here even when the panel area is View.
  const recordArea = recordingArea ?? area;
  const isGif = recordArea === 'selection';
  const showScale = area === 'selection' || recordingArea === 'selection';
  const scaleLocked = isExporting || recordingArea === 'selection' || !bounds;
  const videoAvailable = videoFormatOptions.length > 0;
  const canStartRecording = isGif ? selectionReady && gifAllowed : canvasReady && videoAvailable;
  const recordLabel = getRecordLabel(
    recordingStatus,
    isGif ? 'GIF' : `${VIDEO_RECORDING_FORMATS[videoFormat].label} video`,
  );
  const recordDisabled = recordingStatus === 'saving' || (!isRecording && !canStartRecording);
  const RecordIcon = isRecording ? Square : Circle;

  const handleSaveImage = () => { void saveImage(); };

  return (
    <CollapsibleSection
      sectionId="export"
      title="Export"
      controls={[{
        id: 'export-save-image',
        icon: ImageDown,
        label: saveLabel,
        disabled: !imageReady || isExporting,
        visibility: 'collapsed',
        onClick: handleSaveImage,
      }, {
        id: 'export-record-video',
        icon: RecordIcon,
        label: recordLabel,
        disabled: recordDisabled,
        hidden: !isGif && !videoAvailable,
        visibility: 'collapsed',
        onClick: toggleRecording,
      }]}
    >
      {showArea && (
        <ControlSummary
          title="Area"
          detail={area === 'selection'
            ? getSelectionDetail(bounds, selectionOutput, selectionImageAllowed)
            : canvasDetail}
        >
          <div className="export-toggle-group" role="group" aria-label="Capture area">
            <Toggle pressed={area === 'view'} disabled={isExporting || isRecording}
              onToggle={() => setArea('view')}>View</Toggle>
            <Toggle pressed={area === 'selection'} disabled={isExporting || isRecording || !selectionSize}
              title={selectionSize ? 'Capture selected cells' : 'Select cells in the flat grid first'}
              onToggle={() => setArea('selection')}>Selection</Toggle>
          </div>
        </ControlSummary>
      )}
      {showScale && (
        <ControlSummary title="Scale" detail={scaleAuto ? 'Follows zoom' : 'Fixed'}>
          <div className="export-scale-controls">
            <Toggle
              pressed={scaleAuto}
              disabled={scaleLocked}
              title="Follow the current zoom"
              onToggle={() => setSelectionScaleAuto(!scaleAuto)}
            >
              Auto
            </Toggle>
            <CompactNumericInput
              aria-label="Selection pixels per cell"
              autoWidth
              className="export-scale"
              disabled={scaleLocked}
              min={1}
              max={MAX_SELECTION_PIXELS_PER_CELL}
              suffix="px/cell"
              value={pixelsPerCell}
              // Touching the number pins the Scale, even when the value is unchanged.
              onInteractionStart={() => {
                if (scaleAuto) setSelectionScaleAuto(false);
              }}
              onChange={setSelectionPixelsPerCell}
            />
          </div>
        </ControlSummary>
      )}
      {/* Without the Area row, the canvas size moves here so it is still shown once. */}
      <ControlSummary title="Image" detail={showArea ? undefined : canvasDetail} />
      <div className="export-action-row">
        <Select
          ariaLabel="Image format"
          disabled={isExporting || formatOptions.length < 2}
          options={formatOptions}
          value={format}
          onChange={setFormat}
        />
        <div className={`export-image-quality-slot${format === 'png' ? ' is-lossless' : ''}`}>
          <CompactNumericInput
            aria-label="Image quality (%)"
            autoWidth
            className="export-image-quality"
            disabled={isExporting || format === 'png'}
            min={MIN_IMAGE_EXPORT_QUALITY}
            max={MAX_IMAGE_EXPORT_QUALITY}
            prefix="Quality"
            suffix="%"
            value={quality}
            onChange={setQuality}
          />
          {format === 'png' && (
            <span className="export-chip export-image-lossless">Lossless</span>
          )}
        </div>
        <Button
          disabled={!imageReady || isExporting}
          aria-label={saveLabel}
          aria-busy={isExporting}
          icon={<ImageDown size={14} strokeWidth={2.25} />}
          title={saveLabel}
          onClick={handleSaveImage}
        >
          {isExporting ? 'Saving…' : 'Save'}
        </Button>
      </div>
      <ControlSummary className="export-recording-heading" title="Recording">
        <ControlSummaryDetail>
          {isRecording
            ? getProgressDetail(recordingStatus, recordingProgress)
            : isGif
              ? getGifDetail(bounds !== null, gifAllowed)
              : videoAvailable ? 'Real time' : 'Not supported in this browser'}
        </ControlSummaryDetail>
      </ControlSummary>
      {(isGif || videoAvailable) && (
        <>
          <Switch
            checked={playOnRecord}
            label="Auto-play on record"
            onChange={setPlayOnRecord}
          />
          <div className={`export-action-row${isGif ? ' is-gif' : ''}`}>
            {isGif ? (
              <span className="export-chip" title="Selections record as looping GIFs">GIF</span>
            ) : (
              <>
                <Select
                  ariaLabel="Video format"
                  disabled={isRecording || videoFormatOptions.length < 2}
                  options={videoFormatOptions}
                  value={videoFormat}
                  onChange={setVideoFormat}
                />
                <Select
                  ariaLabel="Video quality"
                  disabled={isRecording}
                  options={VIDEO_RECORDING_QUALITY_OPTIONS}
                  value={videoQuality}
                  onChange={setVideoQuality}
                />
              </>
            )}
            <Button
              disabled={recordDisabled}
              aria-label={recordLabel}
              aria-busy={recordingStatus === 'saving'}
              icon={<RecordIcon className="export-record-icon" size={14} strokeWidth={2.25} />}
              title={`${recordLabel} (${getShortcutText('record')})`}
              onClick={toggleRecording}
            >
              {getRecordButtonText(recordingStatus)}
            </Button>
          </div>
        </>
      )}
    </CollapsibleSection>
  );
}

function getRecordLabel(status: VideoRecordingStatus, subject: string) {
  if (status === 'saving') return 'Saving recording…';
  if (status === 'idle') return `Record ${subject}`;
  return 'Stop recording and save';
}

function getRecordButtonText(status: VideoRecordingStatus) {
  if (status === 'saving') return 'Saving…';
  return status === 'idle' ? 'Record' : 'Stop';
}

function formatPixels({ width, height }: PixelSize) {
  return `${width} × ${height} px`;
}

/** Cells and the output they produce at the current Scale, shown once for Image and GIF. */
function getSelectionDetail(bounds: PixelSize | null, output: PixelSize | null, allowed: boolean) {
  if (!bounds || !output) return 'No selection';
  const detail = `${bounds.width} × ${bounds.height} cells → ${formatPixels(output)}`;
  return allowed ? detail : `${detail} · too large`;
}

function getProgressDetail(status: VideoRecordingStatus, progress: CanvasRecordingProgress | null) {
  if (status === 'saving') return 'Saving…';
  const time = formatRecordingDuration(progress?.elapsedMs ?? 0);
  const recorded = formatRecordingSize(progress?.bytes ?? 0);
  return `${status === 'paused' ? 'Paused' : 'Recording'} ${time} · ${recorded}`;
}

function getGifDetail(hasSelection: boolean, allowed: boolean) {
  if (!hasSelection) return 'Select cells first';
  return allowed ? 'Loops · 1 frame per step' : 'Too large for GIF · lower the Scale';
}

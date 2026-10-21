import { ImageDown } from 'lucide-react';
import { useMemo } from 'react';
import {
  IMAGE_EXPORT_FORMAT_OPTIONS,
  IMAGE_EXPORT_FORMATS,
  MAX_IMAGE_EXPORT_QUALITY,
  MIN_IMAGE_EXPORT_QUALITY,
} from '../../constants/imageExport';
import { useCanvasExportStore } from '../../state/useCanvasExportStore';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { CompactNumericInput } from '../components/ui/CompactNumericInput';
import { Select } from '../components/ui/select/Select';
import { Toggle } from '../components/ui/Toggle';
import './ExportSection.css';

export function ExportSection() {
  const instrumentMode = useInstrumentModeStore((state) => state.instrumentMode);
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
  const formatOptions = useMemo(() => IMAGE_EXPORT_FORMAT_OPTIONS.filter(
    (option) => supportedFormats.includes(option.value),
  ), [supportedFormats]);
  const outputSize = area === 'selection' ? selectionSize : size;
  const ready = sourceMode === instrumentMode && outputSize !== null;
  const saveLabel = isExporting ? 'Saving image…'
    : `Save ${IMAGE_EXPORT_FORMATS[format].label}${area === 'selection' ? ' from selection' : ''}`;

  const handleSaveImage = () => { void saveImage(); };

  return (
    <CollapsibleSection
      sectionId="export"
      title="Export"
      controls={[{
        id: 'export-save-image',
        icon: ImageDown,
        label: saveLabel,
        disabled: !ready || isExporting,
        visibility: 'collapsed',
        onClick: handleSaveImage,
      }]}
    >
      <ControlSummary
        title="Image"
        detail={ready ? `${outputSize.width} × ${outputSize.height} px` : 'Preparing canvas…'}
      >
        <div className="export-image-area" role="group" aria-label="Image capture area">
          <Toggle pressed={area === 'view'} disabled={isExporting}
            onToggle={() => setArea('view')}>View</Toggle>
          <Toggle pressed={area === 'selection'} disabled={isExporting || !selectionSize}
            title={selectionSize ? 'Export selected cells' : 'Select cells in the flat grid first'}
            onToggle={() => setArea('selection')}>Selection</Toggle>
        </div>
      </ControlSummary>
      <div className="export-image-row">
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
            <span className="export-image-lossless">Lossless</span>
          )}
        </div>
        <Button
          disabled={!ready || isExporting}
          aria-label={saveLabel}
          aria-busy={isExporting}
          icon={<ImageDown size={14} strokeWidth={2.25} />}
          title={saveLabel}
          onClick={handleSaveImage}
        >
          {isExporting ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </CollapsibleSection>
  );
}

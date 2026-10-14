import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { createSelectionPreviewPixels } from '../../../../simulation/selection/selectionPreview';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useUiStore } from '../../../../state/useUiStore';
import { parseHexColor } from '../../../../utilities/colorUtils';
import './SelectionPreview.css';

export function SelectionPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const bounds = useGridSelectionStore((state) => state.bounds);
  const capture = useGridSelectionStore((state) => state.capture);
  const error = useGridSelectionStore((state) => state.error);
  const setPreviewInView = useGridSelectionStore((state) => state.setPreviewInView);
  const primaryColor = useUiStore((state) => state.primaryColor);
  const preview = useMemo(() => capture
    ? createSelectionPreviewPixels(capture,
      parseHexColor('#e9eef0'), parseHexColor(primaryColor))
    : null, [capture, primaryColor]);

  useEffect(() => {
    const previewElement = previewRef.current;
    if (!previewElement) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setPreviewInView(entry.isIntersecting && entry.intersectionRatio > 0);
    });
    observer.observe(previewElement);

    return () => {
      observer.disconnect();
      setPreviewInView(false);
    };
  }, [setPreviewInView]);

  useLayoutEffect(() => {
    const context = canvasRef.current?.getContext('2d');

    if (context && capture && preview) {
      const image = new ImageData(preview.pixels, capture.bounds.width, capture.bounds.height);
      context.putImageData(image, 0, 0);
    }
  }, [capture, preview]);

  return (
    <div ref={previewRef} className="selection-preview">
      <div className="selection-preview-stage">
        {capture ? (
          <canvas
            ref={canvasRef}
            width={capture.bounds.width}
            height={capture.bounds.height}
            role="img"
            aria-label={`Selected grid state: ${capture.bounds.width} by ${capture.bounds.height} cells, ${preview?.livingCells ?? 0} live and ${preview?.refractoryCells ?? 0} refractory cells`}
          />
        ) : !bounds || error ? (
          <p className="selection-preview-placeholder" role={error ? 'alert' : 'status'}>
            {error ?? 'No selection.'}
          </p>
        ) : null}
      </div>
      <div className="selection-preview-legend">
        <span className="selection-preview-live">{preview?.livingCells ?? 0} live</span>
        <span className="selection-preview-refractory">{preview?.refractoryCells ?? 0} refractory</span>
      </div>
      {capture && error && (
        <p className="selection-preview-placeholder" role="alert">{error}</p>
      )}
    </div>
  );
}

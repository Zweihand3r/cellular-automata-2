import { useEffect, useLayoutEffect, useRef } from 'react';
import type { GridRect, GridStateRegion } from '../../../../simulation/selection/gridSelection';
import type { SelectionPreviewData } from '../../../../simulation/selection/selectionPreview';
import './SelectionPreview.css';

export function SelectionPreview({
  bounds,
  capture,
  error,
  onPreviewInView,
  preview,
}: {
  bounds: GridRect | null;
  capture: GridStateRegion | null;
  error: string | null;
  onPreviewInView: (inView: boolean) => void;
  preview: SelectionPreviewData | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previewElement = previewRef.current;
    if (!previewElement) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      onPreviewInView(entry.isIntersecting && entry.intersectionRatio > 0);
    });
    observer.observe(previewElement);

    return () => {
      observer.disconnect();
      onPreviewInView(false);
    };
  }, [onPreviewInView]);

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
      {capture && error && (
        <p className="selection-preview-placeholder" role="alert">{error}</p>
      )}
    </div>
  );
}

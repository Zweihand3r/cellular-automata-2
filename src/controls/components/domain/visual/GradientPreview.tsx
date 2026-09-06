import { createGradientPreviewBackground } from './gradientPreviewUtils';
import './GradientPreview.css';

export type GradientPreviewProps = {
  className?: string;
  stops: ReadonlyArray<{ color: string; position: number }>;
};

export function GradientPreview({
  className,
  stops,
}: GradientPreviewProps) {
  const classes = ['gradient-preview', className].filter(Boolean).join(' ');

  return (
    <span className={classes} aria-hidden="true">
      <span
        className="gradient-preview-strip"
        style={{ background: createGradientPreviewBackground(stops) }}
      />
    </span>
  );
}

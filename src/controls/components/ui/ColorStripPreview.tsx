import './ColorStripPreview.css';

export type ColorStripPreviewItem = {
  background: string;
};

export type ColorStripPreviewProps = {
  backgroundColor: string;
  showBackground?: boolean;
  strips: readonly ColorStripPreviewItem[];
};

export function ColorStripPreview({
  backgroundColor,
  showBackground = true,
  strips,
}: ColorStripPreviewProps) {
  return (
    <span
      className={showBackground
        ? 'color-strip-preview'
        : 'color-strip-preview without-background'}
      aria-hidden="true"
    >
      {showBackground && (
        <span
          className="color-strip-preview-background"
          style={{ background: backgroundColor }}
        />
      )}
      <span className="color-strip-preview-strips">
        {strips.map((strip, index) => (
          <span
            key={index}
            className="color-strip-preview-strip"
            style={{ background: strip.background }}
          />
        ))}
      </span>
    </span>
  );
}

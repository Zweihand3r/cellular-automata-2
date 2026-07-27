import {
  BLACK_RGB,
  getContrastRatio,
  parseHexColor,
  WHITE_RGB,
} from '../../../../utilities/colorUtils';
import './ColorPreview.css';

export type ColorPreviewProps = {
  ariaLabel: string;
  className?: string;
  color: string;
  label: string;
  title?: string;
  onClick?: () => void;
};

export function ColorPreview({
  ariaLabel,
  className,
  color,
  label,
  onClick,
  title,
}: ColorPreviewProps) {
  const classes = [
    'color-preview',
    onClick ? 'is-clickable' : '',
    className ?? '',
  ].filter(Boolean).join(' ');
  const content = (
    <span className="color-preview-color" style={{ backgroundColor: color }}>
      <span
        aria-hidden="true"
        className="color-preview-label"
        style={{ color: getPreviewLabelColor(color) }}
      >
        {label}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        aria-label={ariaLabel}
        className={classes}
        title={title}
        type="button"
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      className={classes}
      role="img"
      title={title}
    >
      {content}
    </span>
  );
}

function getPreviewLabelColor(color: string) {
  const background = parseHexColor(color);
  const blackContrast = getContrastRatio(background, BLACK_RGB);
  const whiteContrast = getContrastRatio(background, WHITE_RGB);

  return blackContrast >= whiteContrast ? '#000000' : '#ffffff';
}

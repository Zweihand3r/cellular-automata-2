import { useRef, useState, type ReactNode } from 'react';
import { FloatingTooltip } from './FloatingTooltip';
import './PreviewCard.css';

const TOOLTIP_DELAY_MS = 350;

export type PreviewCardProps = {
  actions?: ReactNode;
  ariaLabel?: string;
  isActive?: boolean;
  onSelect: () => void;
  preview: ReactNode;
  summary: ReactNode;
  title: ReactNode;
  tooltip?: ReactNode;
};

export function PreviewCard({
  actions,
  ariaLabel,
  isActive = false,
  onSelect,
  preview,
  summary,
  title,
  tooltip,
}: PreviewCardProps) {
  const contentRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hasTooltip = tooltip !== undefined && tooltip !== null;
  const hideTooltip = () => setIsTooltipVisible(false);

  return (
    <>
      <article className={`preview-card ${isActive ? 'is-active' : ''}`}>
        <button
          ref={contentRef}
          type="button"
          aria-current={isActive ? 'true' : undefined}
          aria-label={ariaLabel}
          className="preview-card-content"
          onBlur={hideTooltip}
          onClick={() => {
            hideTooltip();
            onSelect();
          }}
          onFocus={() => hasTooltip && setIsTooltipVisible(true)}
          onPointerEnter={() => hasTooltip && setIsTooltipVisible(true)}
          onPointerLeave={hideTooltip}
        >
          <span className="preview-card-text">
            <span className="preview-card-title">{title}</span>
            <span className="preview-card-summary">{summary}</span>
          </span>
          {preview}
        </button>

        {actions && <div className="preview-card-actions">{actions}</div>}
      </article>
      {hasTooltip && (
        <FloatingTooltip
          anchorRef={contentRef}
          delay={TOOLTIP_DELAY_MS}
          label={tooltip}
          visible={isTooltipVisible}
        />
      )}
    </>
  );
}

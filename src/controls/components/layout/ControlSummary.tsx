import type { ReactNode } from 'react';
import './ControlSummary.css';

export type ControlSummaryProps = {
  children?: ReactNode;
  className?: string;
  detail?: ReactNode;
  title: ReactNode;
};

export function ControlSummary({
  children,
  className,
  detail,
  title,
}: ControlSummaryProps) {
  const classes = ['control-summary-row', className].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      <ControlSummaryCopy>
        <span>{title}</span>
        {detail !== undefined && (
          <ControlSummaryDetail>{detail}</ControlSummaryDetail>
        )}
      </ControlSummaryCopy>
      {children}
    </div>
  );
}

export type ControlSummaryCopyProps = {
  children: ReactNode;
  className?: string;
};

export function ControlSummaryCopy({
  children,
  className,
}: ControlSummaryCopyProps) {
  const classes = ['control-summary-copy', className].filter(Boolean).join(' ');

  return <div className={classes}>{children}</div>;
}

export function ControlSummaryDetail({ children }: { children: ReactNode }) {
  return <span className="control-summary-detail">{children}</span>;
}

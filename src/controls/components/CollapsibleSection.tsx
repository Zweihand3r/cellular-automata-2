import { useId, useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeading, type SectionHeadingProps } from './SectionHeading';

export type CollapsibleSectionProps = {
  children: ReactNode;
  icon: LucideIcon;
  title: string;
  className?: string;
  defaultCollapsed?: boolean;
  lock?: SectionHeadingProps['lock'];
  randomize?: SectionHeadingProps['randomize'];
  titleAction?: SectionHeadingProps['titleAction'];
};

export function CollapsibleSection({
  children,
  className,
  defaultCollapsed = false,
  icon,
  lock,
  randomize,
  title,
  titleAction,
}: CollapsibleSectionProps) {
  const contentId = useId();
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const classes = ['control-group', className, isCollapsed ? 'is-collapsed' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes}>
      <SectionHeading
        collapseControlsId={contentId}
        icon={icon}
        isCollapsed={isCollapsed}
        lock={lock}
        randomize={randomize}
        titleAction={titleAction}
        onToggleCollapse={() => setIsCollapsed((collapsed) => !collapsed)}
      >
        {title}
      </SectionHeading>

      <div
        id={contentId}
        className="control-group-content"
        hidden={isCollapsed}
      >
        {children}
      </div>
    </section>
  );
}

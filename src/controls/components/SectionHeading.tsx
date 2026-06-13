import type { LucideIcon } from 'lucide-react';

export type SectionHeadingProps = {
  icon: LucideIcon;
  children: string;
};

export function SectionHeading({ icon: Icon, children }: SectionHeadingProps) {
  return (
    <h2 className="section-heading">
      <Icon
        aria-hidden="true"
        size={14}
        strokeWidth={2.25}
      />
      <span>{children}</span>
    </h2>
  );
}

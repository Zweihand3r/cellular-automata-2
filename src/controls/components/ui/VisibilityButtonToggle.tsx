import { Eye, EyeOff } from 'lucide-react';
import { Toggle } from './Toggle';
import './VisibilityButtonToggle.css';

export type VisibilityButtonToggleProps = {
  enabled: boolean;
  subject: string;
  onToggle: () => void;
};

export function VisibilityButtonToggle({
  enabled,
  subject,
  onToggle,
}: VisibilityButtonToggleProps) {
  return (
    <Toggle
      aria-label={`${enabled ? 'Disable' : 'Enable'} ${subject}`}
      className="visibility-button-toggle"
      icon={<EyeOff aria-hidden="true" strokeWidth={2.25} />}
      pressed={enabled}
      pressedIcon={<Eye aria-hidden="true" strokeWidth={2.25} />}
      onToggle={onToggle}
    >
      {enabled ? 'On' : 'Off'}
    </Toggle>
  );
}

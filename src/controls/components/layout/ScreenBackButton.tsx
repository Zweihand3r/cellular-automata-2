import { ChevronLeft } from 'lucide-react';
import { ToolbarButton } from '../ui/ToolbarButton';

type ScreenBackButtonProps = {
  onBack: () => void;
};

export function ScreenBackButton({ onBack }: ScreenBackButtonProps) {
  return (
    <ToolbarButton
      label="Back"
      onClick={onBack}
    >
      <ChevronLeft size={15} strokeWidth={2.35} />
    </ToolbarButton>
  );
}

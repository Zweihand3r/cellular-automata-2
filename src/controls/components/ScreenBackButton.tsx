import { ChevronLeft } from 'lucide-react';

type ScreenBackButtonProps = {
  onBack: () => void;
};

export function ScreenBackButton({ onBack }: ScreenBackButtonProps) {
  return (
    <button
      type="button"
      className="panel-screen-back"
      aria-label="Back"
      title="Back"
      onClick={onBack}
    >
      <ChevronLeft size={26} strokeWidth={2.25} />
    </button>
  );
}

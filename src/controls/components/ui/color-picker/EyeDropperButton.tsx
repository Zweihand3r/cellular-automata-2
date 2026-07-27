import { useState } from 'react';
import { Pipette } from 'lucide-react';
import { Button } from '../Button';
import './EyeDropperButton.css';

export type EyeDropperButtonProps = {
  onPick: (color: string) => void;
};

type EyeDropperInstance = {
  open: (options?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }>;
};

type EyeDropperWindow = Window & {
  EyeDropper?: new () => EyeDropperInstance;
};

export function EyeDropperButton({ onPick }: EyeDropperButtonProps) {
  const [isPicking, setIsPicking] = useState(false);
  const EyeDropper = typeof window === 'undefined'
    ? undefined
    : (window as EyeDropperWindow).EyeDropper;
  const isSupported = EyeDropper !== undefined;

  const pickColor = async () => {
    if (!EyeDropper || isPicking) {
      return;
    }

    setIsPicking(true);

    try {
      const result = await new EyeDropper().open();
      onPick(result.sRGBHex);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        console.error('Unable to pick a screen color.', error);
      }
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <Button
      aria-label="Pick color from screen"
      className="color-picker-eyedropper-button"
      disabled={!isSupported || isPicking}
      icon={<Pipette size={14} strokeWidth={2.2} />}
      title={isSupported ? 'Pick color from screen' : 'Eye dropper is not supported'}
      onClick={pickColor}
    />
  );
}

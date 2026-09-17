import { ArrowLeft, Pause, Play, StepForward } from 'lucide-react';
import { useToolbarContextDismissal } from '../../../hooks/useToolbarContextDismissal';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarSliderField } from '../../ui/ToolbarSliderField';
import './TransportToolbarContext.css';

export function TransportToolbarContext({
  autoFocus = false,
  controlsDisabled = false,
  isPlaying,
  maxSpeed,
  minSpeed,
  speed,
  onRequestClose,
  onSpeedChange,
  onStep,
  onTogglePlaying,
}: {
  autoFocus?: boolean;
  controlsDisabled?: boolean;
  isPlaying: boolean;
  maxSpeed: number;
  minSpeed: number;
  speed: number;
  onRequestClose: (restoreFocus?: boolean) => void;
  onSpeedChange: (speed: number) => void;
  onStep: () => void;
  onTogglePlaying: () => void;
}) {
  const PlayStateIcon = isPlaying ? Pause : Play;
  const canStepManually = !isPlaying && !controlsDisabled;
  const {
    rootRef,
    onPointerDownCapture,
    onPointerEnter,
    onPointerLeave,
  } = useToolbarContextDismissal({
    autoFocus,
    initialFocusSelector: 'button:not(:disabled), input:not(:disabled)',
    onRequestClose,
  });

  return (
    <div
      ref={rootRef}
      aria-label="Simulation controls"
      className="transport-toolbar-context"
      role="group"
      onPointerDownCapture={onPointerDownCapture}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <div className="transport-toolbar-actions">
        <ToolbarButton
          disabled={controlsDisabled}
          label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          onClick={onTogglePlaying}
        >
          <PlayStateIcon aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>

        <ToolbarButton
          disabled={!canStepManually}
          label="Next step"
          onClick={onStep}
        >
          <StepForward aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
      </div>

      <ToolbarSliderField
        ariaLabel="Simulation speed"
        ariaValueText={`${speed} steps per second`}
        label="Speed"
        max={maxSpeed}
        min={minSpeed}
        output={`${speed}/s`}
        value={speed}
        onChange={onSpeedChange}
      />

      <ToolbarButton
        label="Return to main toolbar"
        onClick={(event) => onRequestClose(event.detail === 0)}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}

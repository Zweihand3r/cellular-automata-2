import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  CAMERA_NAVIGATION_OPTIONS,
  CAMERA_PROJECTION_OPTIONS,
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_SPEED,
  type CameraNavigationMode,
  type CameraProjection,
} from '../../../../constants/camera';
import type { CameraToolbarPage, CameraToolbarSubpage } from '../../../toolbarContext';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarOptionPanel } from '../../ui/ToolbarOptionPanel';
import { ToolbarOptionPanelButton } from '../../ui/ToolbarOptionPanelButton';
import { ToolbarSliderField } from '../../ui/ToolbarSliderField';
import './CameraToolbarContext.css';

export function CameraToolbarContext({
  autoFocus = false,
  page,
  mode,
  speed,
  projection,
  normalControls,
  onModeChange,
  onProjectionChange,
  onOpenPage,
  onSpeedChange,
  onReset,
  onRequestClose,
  onReturnToControls,
}: {
  autoFocus?: boolean;
  page: CameraToolbarPage;
  mode: CameraNavigationMode;
  speed: number;
  projection?: CameraProjection;
  normalControls?: ReactNode;
  onModeChange: (mode: CameraNavigationMode) => void;
  onProjectionChange?: (projection: CameraProjection) => void;
  onOpenPage: (page: CameraToolbarSubpage, autoFocus: boolean) => void;
  onSpeedChange: (value: number) => void;
  onReset: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
}) {
  const flying = mode === 'fly';
  const selectedModeLabel = CAMERA_NAVIGATION_OPTIONS.find(
    (option) => option.value === mode,
  )?.label ?? mode;
  const selectedProjectionLabel = CAMERA_PROJECTION_OPTIONS.find(
    (option) => option.value === projection,
  )?.label;

  return (
    <div className="camera-toolbar-context">
      {page === 'navigation' ? (
        <ToolbarOptionPanel
          ariaLabel="Camera navigation"
          title="Navigation"
          autoFocus={autoFocus}
          items={CAMERA_NAVIGATION_OPTIONS.map((option) => ({
            id: option.value,
            value: option.value,
            content: option.label,
            ariaLabel: option.label,
            selected: option.value === mode,
          }))}
          onBack={onReturnToControls}
          onSelect={(item, event) => {
            onModeChange(item.value);
            onReturnToControls(event.detail === 0);
          }}
        />
      ) : page === 'projection' && onProjectionChange ? (
        <ToolbarOptionPanel
          ariaLabel="Camera projection"
          title="Projection"
          autoFocus={autoFocus}
          items={CAMERA_PROJECTION_OPTIONS.map((option) => ({
            id: option.value,
            value: option.value,
            content: option.label,
            ariaLabel: option.label,
            selected: option.value === projection,
          }))}
          onBack={onReturnToControls}
          onSelect={(item, event) => {
            onProjectionChange(item.value);
            onReturnToControls(event.detail === 0);
          }}
        />
      ) : (
        <div
          aria-label="Camera controls"
          className={`camera-toolbar-controls is-${flying ? 'fly' : 'normal'}`}
          role="group"
        >
          <ToolbarOptionPanelButton
            className="camera-toolbar-navigation-trigger"
            label={`Camera navigation: ${selectedModeLabel}`}
            text={selectedModeLabel}
            onClick={(event) => onOpenPage('navigation', event.detail === 0)}
          />
          {flying ? (
            <ToolbarSliderField
              ariaLabel="Fly camera speed"
              ariaValueText={`${speed.toFixed(1)} units per second`}
              label="Speed"
              min={MIN_FLY_CAMERA_SPEED}
              max={MAX_FLY_CAMERA_SPEED}
              step={0.1}
              output={`${speed.toFixed(1)}/s`}
              value={speed}
              onChange={onSpeedChange}
            />
          ) : (
            <>
              {selectedProjectionLabel && onProjectionChange && (
                <ToolbarOptionPanelButton
                  className="camera-toolbar-projection-trigger"
                  label={`Camera projection: ${selectedProjectionLabel}`}
                  text={selectedProjectionLabel}
                  onClick={(event) => onOpenPage('projection', event.detail === 0)}
                />
              )}
              {normalControls}
            </>
          )}
          <ToolbarButton
            className="camera-toolbar-icon-action"
            label="Reset camera view"
            onClick={onReset}
          >
            <RotateCcw aria-hidden="true" size={18} strokeWidth={2.25} />
          </ToolbarButton>
          <ToolbarButton
            className="camera-toolbar-icon-action"
            label="Return to main toolbar"
            onClick={(event) => onRequestClose(event.detail === 0)}
          >
            <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>
      )}
    </div>
  );
}

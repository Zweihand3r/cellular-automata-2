import { ArrowLeft, LocateFixed } from 'lucide-react';
import { useState } from 'react';
import { PLANET_ATMOSPHERE_LABELED_OPTIONS } from '../../../../constants/options';
import { SCENE_FORM_OPTIONS, SCENE_GROUND_OPTIONS } from '../../../../constants/scene';
import { selectScenePlain, useInstrumentStore } from '../../../../state/useInstrumentStore';
import type { SceneToolbarPage, SceneToolbarSubpage } from '../../../toolbarContext';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarOptionPanel } from '../../ui/ToolbarOptionPanel';
import { ToolbarOptionPanelButton } from '../../ui/ToolbarOptionPanelButton';
import { CameraViewToolbarControl } from '../camera/CameraViewToolbarControl';
import { SceneClayToolbarToggle } from './SceneClayToolbarToggle';
import { SurfaceToolbarControl } from './SurfaceControl';
import './SceneToolbarContext.css';

/**
 * Compact Scene controls for the 2.5D toolbar: Form, Surface, Clay, the form's
 * own option (Plane ground or Planet atmosphere) and a camera action: Plane
 * view presets or a Planet camera reset. Scene state is read from the store;
 * the toolbar owns page navigation.
 */
export function SceneToolbarContext({
  autoFocus = false,
  page,
  onOpenPage,
  onRequestClose,
  onReturnToControls,
}: {
  autoFocus?: boolean;
  page: SceneToolbarPage;
  onOpenPage: (page: SceneToolbarSubpage, autoFocus: boolean) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
}) {
  const [cameraExpanded, setCameraExpanded] = useState(false);
  const form = useInstrumentStore((state) => state.sceneForm);
  const setForm = useInstrumentStore((state) => state.setSceneForm);
  const plain = useInstrumentStore(selectScenePlain);
  const groundMode = useInstrumentStore((state) => state.sceneGroundMode);
  const setGroundMode = useInstrumentStore((state) => state.setSceneGroundMode);
  const atmosphere = useInstrumentStore((state) => state.planetAtmosphereMode);
  const setAtmosphere = useInstrumentStore((state) => state.setPlanetAtmosphereMode);
  const applyCameraView = useInstrumentStore((state) => state.applySceneCameraView);
  const resetCamera = useInstrumentStore((state) => state.resetSceneCamera);

  if (page === 'form') {
    return (
      <ToolbarOptionPanel
        ariaLabel="Scene form"
        autoFocus={autoFocus}
        items={SCENE_FORM_OPTIONS.map((option) => ({
          id: option.value,
          value: option.value,
          content: option.label,
          ariaLabel: option.label,
          selected: option.value === form,
        }))}
        title="Form"
        onBack={onReturnToControls}
        onSelect={(item, event) => {
          setForm(item.value);
          onReturnToControls(event.detail === 0);
        }}
      />
    );
  }

  if (page === 'ground') {
    return (
      <ToolbarOptionPanel
        ariaLabel="Ground"
        autoFocus={autoFocus}
        items={SCENE_GROUND_OPTIONS.map((option) => ({
          id: option.value,
          value: option.value,
          content: option.label,
          ariaLabel: option.label,
          selected: option.value === groundMode,
        }))}
        title="Ground"
        onBack={onReturnToControls}
        onSelect={(item, event) => {
          setGroundMode(item.value);
          onReturnToControls(event.detail === 0);
        }}
      />
    );
  }

  if (page === 'atmosphere') {
    return (
      <ToolbarOptionPanel
        ariaLabel="Planet atmosphere"
        autoFocus={autoFocus}
        items={PLANET_ATMOSPHERE_LABELED_OPTIONS.map((option) => ({
          id: option.value,
          value: option.value,
          content: option.label,
          ariaLabel: option.label,
          selected: option.value === atmosphere,
        }))}
        title="Atmosphere"
        onBack={onReturnToControls}
        onSelect={(item, event) => {
          setAtmosphere(item.value);
          onReturnToControls(event.detail === 0);
        }}
      />
    );
  }

  const formLabel = SCENE_FORM_OPTIONS.find(
    (option) => option.value === form,
  )?.label ?? form;
  const groundLabel = SCENE_GROUND_OPTIONS.find(
    (option) => option.value === groundMode,
  )?.label ?? groundMode;
  const atmosphereLabel = PLANET_ATMOSPHERE_LABELED_OPTIONS.find(
    (option) => option.value === atmosphere,
  )?.label ?? atmosphere;

  return (
    <div
      aria-label="Scene controls"
      className={`scene-toolbar-context${cameraExpanded ? ' is-camera-expanded' : ''}`}
      role="group"
    >
      <ToolbarOptionPanelButton
        className="scene-toolbar-form-trigger"
        label={`Scene form: ${formLabel}`}
        text={formLabel}
        onClick={(event) => onOpenPage('form', event.detail === 0)}
      />
      <SurfaceToolbarControl />

      {!plain && (
        <SceneClayToolbarToggle className="scene-toolbar-icon-action" />
      )}

      {form === 'plane' ? (
        <ToolbarOptionPanelButton
          className="scene-toolbar-option-trigger scene-toolbar-ground-trigger"
          label={`Ground: ${groundLabel}`}
          text={groundLabel}
          onClick={(event) => onOpenPage('ground', event.detail === 0)}
        />
      ) : (
        <ToolbarOptionPanelButton
          className="scene-toolbar-option-trigger scene-toolbar-atmosphere-trigger"
          label={`Atmosphere: ${atmosphereLabel}`}
          text={atmosphereLabel}
          onClick={(event) => onOpenPage('atmosphere', event.detail === 0)}
        />
      )}

      {form === 'plane' ? (
        <CameraViewToolbarControl
          className="scene-toolbar-camera"
          onExpandedChange={setCameraExpanded}
          onViewSelect={applyCameraView}
        />
      ) : (
        <ToolbarButton
          className="scene-toolbar-icon-action scene-toolbar-camera"
          label="Reset camera view"
          onClick={resetCamera}
        >
          <LocateFixed aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
      )}
      <ToolbarButton
        className="scene-toolbar-icon-action"
        label="Return to main toolbar"
        onClick={(event) => onRequestClose(event.detail === 0)}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}

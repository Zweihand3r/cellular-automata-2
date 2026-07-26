import { PanelScreen, PanelScreenContent } from '../components/PanelScreen';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './VolumeControlsScreen.css';

type VolumeControlsScreenProps = {
  onBack: () => void;
};

export function VolumeControlsScreen({
  onBack,
}: VolumeControlsScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'controls',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader title="3D Shortcuts" onBack={onBack} />

      <PanelScreenContent
        className="volume-controls-screen-content"
        ref={contentRef}
      >
        <section className="volume-control-reference-group">
          <h2>Volume view</h2>
          <dl>
            <div>
              <dt>LMB</dt>
              <dd>Orbit camera</dd>
            </div>
            <div>
              <dt>Wheel</dt>
              <dd>Zoom camera</dd>
            </div>
            <div>
              <dt>RMB</dt>
              <dd>Pan camera</dd>
            </div>
          </dl>
        </section>

        <section className="volume-control-reference-group">
          <h2>Simulation</h2>
          <dl>
            <div>
              <dt>Space</dt>
              <dd>Play or pause</dd>
            </div>
            <div>
              <dt>.</dt>
              <dd>Advance one step while paused</dd>
            </div>
            <div>
              <dt>T</dt>
              <dd>Reseed noise or reapply a deterministic seed</dd>
            </div>
            <div>
              <dt>C</dt>
              <dd>Clear volume</dd>
            </div>
          </dl>
        </section>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}

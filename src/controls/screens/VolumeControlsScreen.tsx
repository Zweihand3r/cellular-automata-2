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
          </dl>
        </section>

        <p className="volume-controls-note">
          Simulation keyboard shortcuts remain inactive until the volume state
          atlas and automata pass are connected.
        </p>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}

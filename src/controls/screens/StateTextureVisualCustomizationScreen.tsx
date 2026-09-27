import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { StateTextureVisualControls } from '../sections/visual/StateTextureVisualControls';
import './VisualCustomizationScreen.css';

export function StateTextureVisualCustomizationScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'visual-customization',
  });

  return (
    <PanelScreen className="visual-customization-screen">
      <PanelScreenHeader
        subtitle="Console-only"
        title="Texture output"
        onBack={onBack}
      />

      <PanelScreenContent
        className="visual-customization-content"
        ref={contentRef}
      >
        <PanelScreenInset>
          <StateTextureVisualControls />
        </PanelScreenInset>
      </PanelScreenContent>

      {scrollbar}
    </PanelScreen>
  );
}

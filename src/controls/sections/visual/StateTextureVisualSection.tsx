import { CollapsibleSection } from '../../components/layout/CollapsibleSection';
import { StateTextureVisualControls } from './StateTextureVisualControls';

export function StateTextureVisualSection({
  onVisualCustomizationOpen,
}: {
  onVisualCustomizationOpen: () => void;
}) {
  return (
    <CollapsibleSection
      sectionId="visual"
      titleContextAction={{
        label: 'Open texture output controls',
        onClick: onVisualCustomizationOpen,
      }}
      title="Texture output"
    >
      <StateTextureVisualControls />
    </CollapsibleSection>
  );
}

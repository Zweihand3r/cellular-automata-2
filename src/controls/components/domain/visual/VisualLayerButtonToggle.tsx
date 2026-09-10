import { VisibilityButtonToggle } from '../../ui/VisibilityButtonToggle';

export type VisualLayerButtonToggleProps = {
  enabled: boolean;
  layerName: 'Age' | 'Refractory' | 'Trails';
  onToggle: () => void;
};

export function VisualLayerButtonToggle({
  enabled,
  layerName,
  onToggle,
}: VisualLayerButtonToggleProps) {
  return (
    <VisibilityButtonToggle
      enabled={enabled}
      subject={`${layerName} layer`}
      onToggle={onToggle}
    />
  );
}

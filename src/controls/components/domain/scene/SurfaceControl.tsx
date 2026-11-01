import { Building2, Mountain, type LucideIcon } from 'lucide-react';
import { SURFACE_OPTIONS, type SurfaceType } from '../../../../constants/surface';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import { PlainSurfaceIcon } from '../../ui/icons/PlainSurfaceIcon';
import './SurfaceControl.css';

type SurfaceChoice = SurfaceType | 'plain';

const SURFACE_ICONS = {
  columns: Building2,
  smooth: Mountain,
} satisfies Record<SurfaceType, LucideIcon>;

const SURFACE_SEGMENTS = [
  { value: 'plain', label: 'Plain', icon: PlainSurfaceIcon },
  ...SURFACE_OPTIONS.map((option) => ({ ...option, icon: SURFACE_ICONS[option.value] })),
] satisfies readonly { value: SurfaceChoice; label: string; icon: LucideIcon }[];

export function SurfaceControl() {
  return <SurfaceControlContent />;
}

export function SurfaceToolbarControl() {
  return <SurfaceControlContent toolbar />;
}

function SurfaceControlContent({ toolbar = false }: { toolbar?: boolean }) {
  const form = useInstrumentStore((state) => state.sceneForm);
  const surface = useInstrumentStore((state) => state.surfaceType);
  const planetPlain = useInstrumentStore((state) => state.planetPlain);
  const selected = form === 'planet' && planetPlain ? 'plain' : surface;

  const selectSurface = (choice: SurfaceChoice) => {
    useInstrumentStore.setState((state) => choice === 'plain'
      ? { planetPlain: true }
      : {
          surfaceType: choice,
          ...(state.sceneForm === 'planet' ? { planetPlain: false } : {}),
        });
  };

  return (
    <ButtonGroup
      as={toolbar ? 'span' : 'div'}
      ariaLabel="Surface type"
      className={toolbar ? 'surface-toolbar-control' : undefined}
      sizing="content"
    >
      {SURFACE_SEGMENTS.filter((option) => option.value !== 'plain' || form === 'planet').map(
        ({ value, label, icon: Icon }) => (
          <ButtonGroupToggle
            key={value}
            aria-label={`${label} surface`}
            title={`${label} surface`}
            icon={<Icon aria-hidden="true" strokeWidth={2.25} />}
            pressed={selected === value}
            onToggle={() => selectSurface(value)}
          />
        ),
      )}
    </ButtonGroup>
  );
}

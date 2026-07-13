import { ScreenBackButton } from '../components/ScreenBackButton';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import './ControlsScreen.css';

type ControlsScreenProps = {
  onBack: () => void;
};

type ControlReferenceItem = {
  action: string;
  control: ControlDisplay;
};

type ControlDisplay =
  | { type: 'key'; label: string }
  | { type: 'mouse-button'; button: 'left' | 'middle' | 'right'; label: string }
  | { type: 'mouse-wheel'; label: string }
  | { type: 'combo'; parts: ControlDisplay[] };

const brushControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Paint' },
  { control: { type: 'mouse-button', button: 'right', label: 'RMB' }, action: 'Erase' },
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Brush size up/down' },
  { control: createKeyCombo('Shift', '1'), action: 'Square brush' },
  { control: createKeyCombo('Shift', '2'), action: 'Diamond brush' },
  { control: createKeyCombo('Shift', '3'), action: 'Circle brush' },
  { control: createKeyCombo('Shift', '4'), action: 'Custom brush' },
];

const generalControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'Space' }, action: 'Play/pause simulation' },
  { control: { type: 'key', label: 'Ctrl' }, action: 'Open/close panel' },
  { control: { type: 'key', label: 'R' }, action: 'Randomize instrument' },
  { control: { type: 'key', label: 'C' }, action: 'Clear canvas' },
  { control: { type: 'key', label: 'T' }, action: 'Re-seed canvas' },
  { control: { type: 'key', label: '~' }, action: 'Toggle CA console' },
  { control: createKeyCombo('Shift', '1'), action: 'Von Neumann 4 neighborhood' },
  { control: createKeyCombo('Shift', '2'), action: 'Moore 8 neighborhood' },
  { control: createKeyCombo('Shift', '3'), action: 'Von Neumann 12 neighborhood' },
  { control: createKeyCombo('Shift', '4'), action: 'Moore 24 neighborhood' },
  { control: createKeyCombo('Shift', 'Q'), action: 'Previous neighborhood' },
  { control: createKeyCombo('Shift', 'E'), action: 'Next neighborhood' },
  {
    control: createControlCombo(
      { type: 'key', label: 'Shift' },
      { type: 'mouse-wheel', label: 'Mouse wheel' },
    ),
    action: 'Speed up/down',
  },
  { control: { type: 'key', label: '1' }, action: 'Mono shading' },
  { control: { type: 'key', label: '2' }, action: 'Age shading' },
  { control: { type: 'key', label: '3' }, action: 'Decay shading' },
];

const flatGeneralControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'B' }, action: 'Activate/deactivate brush' },
  ...generalControls,
];

const flatViewControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Zoom in/out' },
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Pan zoomed view' },
  { control: { type: 'mouse-button', button: 'middle', label: 'MMB' }, action: 'Pan zoomed view' },
];

const planetViewControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Zoom camera' },
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Orbit camera' },
];

export function ControlsScreen({ onBack }: ControlsScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('controls');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);
  const displayMode = useInstrumentStore((state) => state.displayMode);

  return (
    <div className="controls-screen overlay-scrollbar-host">
      <div className="controls-screen-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Shortcuts</span>
          </div>
        </div>
      </div>

      <div
        className="controls-screen-content"
        ref={contentRef}
      >
        {displayMode === 'flat' && (
          <ControlReferenceGroup
            title="When brush is active"
            items={brushControls}
          />
        )}
        <ControlReferenceGroup
          title={displayMode === 'planet' ? 'Planet view' : 'Flat view'}
          items={displayMode === 'planet' ? planetViewControls : flatViewControls}
        />
        <ControlReferenceGroup
          title="General"
          items={displayMode === 'planet' ? generalControls : flatGeneralControls}
        />
      </div>
      {scrollbar}
    </div>
  );
}

type ControlReferenceGroupProps = {
  items: ControlReferenceItem[];
  title: string;
};

function ControlReferenceGroup({ items, title }: ControlReferenceGroupProps) {
  const groupId = `${title.toLowerCase().replace(/\s+/g, '-')}-controls`;

  return (
    <section className="control-reference-group" aria-labelledby={groupId}>
      <h2 id={groupId}>
        <span>{title}</span>
      </h2>

      <dl className="control-reference-list">
        {items.map((item) => (
          <div
            key={`${getControlLabel(item.control)}-${item.action}`}
            className="control-reference-row"
          >
            <dt>
              <ControlGlyph control={item.control} />
            </dt>
            <dd>{item.action}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type ControlGlyphProps = {
  control: ControlDisplay;
};

function ControlGlyph({ control }: ControlGlyphProps) {
  if (control.type === 'combo') {
    return (
      <span className="control-combo" aria-label={getControlLabel(control)}>
        {control.parts.map((part, index) => (
          <span key={`${getControlLabel(part)}-${index}`} className="control-combo-part">
            {index > 0 && <span className="control-combo-plus" aria-hidden="true">+</span>}
            <ControlGlyph control={part} />
          </span>
        ))}
      </span>
    );
  }

  if (control.type === 'key') {
    return <kbd>{control.label}</kbd>;
  }

  if (control.type === 'mouse-wheel') {
    return (
      <span className="mouse-control-glyph" aria-label={control.label} title={control.label}>
        <span className="mouse-wheel-glyph" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="mouse-control-glyph" aria-label={control.label} title={control.label}>
      <span
        className={`mouse-button-glyph is-${control.button}`}
        aria-hidden="true"
      />
    </span>
  );
}

function getControlLabel(control: ControlDisplay): string {
  if (control.type === 'combo') {
    return control.parts.map(getControlLabel).join(' + ');
  }

  return control.label;
}

function createKeyCombo(...labels: string[]): ControlDisplay {
  return createControlCombo(...labels.map((label) => ({ type: 'key', label } as const)));
}

function createControlCombo(...parts: ControlDisplay[]): ControlDisplay {
  return {
    type: 'combo',
    parts,
  };
}

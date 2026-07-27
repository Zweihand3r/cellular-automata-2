import type {
  ControlDisplay,
  ControlReferenceItem,
} from './controlReferenceModel';
import './ControlReference.css';

export function ControlReferenceGroup({
  items,
  title,
}: {
  items: ControlReferenceItem[];
  title: string;
}) {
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

function ControlGlyph({ control }: { control: ControlDisplay }) {
  if (control.type === 'combo') {
    return (
      <span
        aria-label={getControlLabel(control)}
        className="control-combo"
        role="img"
      >
        {control.parts.map((part, index) => (
          <span
            key={`${getControlLabel(part)}-${index}`}
            className="control-combo-part"
          >
            {index > 0 && (
              <span className="control-combo-plus" aria-hidden="true">
                +
              </span>
            )}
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
      <span
        aria-label={control.label}
        className="mouse-control-glyph"
        role="img"
        title={control.label}
      >
        <span className="mouse-wheel-glyph" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span
      aria-label={control.label}
      className="mouse-control-glyph"
      role="img"
      title={control.label}
    >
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

import type { ReactNode } from 'react';
import {
  getControlDisplayLabel,
  type ControlDisplay,
} from './controlReferenceModel';
import './ControlReference.css';

export type ControlReferenceGridColumn = {
  id: string;
  caption: string;
  /** Key held for this column; none for plain presses. */
  modifier?: string;
};

export type ControlReferenceGridRow = {
  id: string;
  keyLabel: string;
  cells: ({ text: string; title: string } | null)[];
};

/** Compact symbols for modifier keys; their names stay accessible. */
const KEY_SYMBOLS: Partial<Record<string, string>> = {
  Shift: '\u21e7',
};

export function ControlReferenceGroup({
  aside,
  children,
  note,
  title,
}: {
  aside?: ReactNode;
  children: ReactNode;
  note?: ReactNode;
  title: string;
}) {
  const groupId = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-controls`;

  return (
    <section className="control-reference-group" aria-labelledby={groupId}>
      <h2 id={groupId}>
        <span>{title}</span>
        {aside && <span className="control-reference-aside">{aside}</span>}
      </h2>
      {children}
      {note && <p className="control-reference-note">{note}</p>}
    </section>
  );
}

export function ControlReferenceList({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <div className="control-reference-section">
      {title && <h3>{title}</h3>}
      <dl className="control-reference-list">{children}</dl>
    </div>
  );
}

/** A variant row (such as the Shift form of the row above) reads muted. */
export function ControlReferenceRow({
  action,
  control,
  variant = false,
}: {
  action: ReactNode;
  control: ControlDisplay;
  variant?: boolean;
}) {
  return (
    <div className={`control-reference-row ${variant ? 'is-variant' : ''}`}>
      <dt>
        <ControlGlyph control={control} />
      </dt>
      <dd>{action}</dd>
    </div>
  );
}

/** Keys down the side, modifiers across the top: read across from the key. */
export function ControlReferenceGrid({
  columns,
  rows,
}: {
  columns: readonly ControlReferenceGridColumn[];
  rows: readonly ControlReferenceGridRow[];
}) {
  return (
    <table className="control-reference-grid">
      <thead>
        <tr>
          <th scope="col" aria-label="Key" />
          {columns.map((column) => (
            <th key={column.id} scope="col">
              <span className="control-reference-grid-modifier">
                {column.modifier
                  ? <KeyChip label={column.modifier} />
                  : <span aria-label="No modifier">-</span>}
              </span>
              <span className="control-reference-grid-caption">{column.caption}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <th scope="row">
              <KeyChip label={row.keyLabel} />
            </th>
            {row.cells.map((cell, index) => (
              <td key={columns[index]?.id ?? index} title={cell?.title}>
                {cell ? cell.text : <span aria-hidden="true">·</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function KeyChip({ label }: { label: string }) {
  const symbol = KEY_SYMBOLS[label];

  return symbol
    ? <kbd aria-label={label} title={label}>{symbol}</kbd>
    : <kbd>{label}</kbd>;
}

function ControlGlyph({ control }: { control: ControlDisplay }) {
  if (control.type === 'combo') {
    return (
      <span
        aria-label={getControlDisplayLabel(control)}
        className="control-combo"
        role="img"
      >
        {control.parts.map((part, index) => (
          <span
            key={`${getControlDisplayLabel(part)}-${index}`}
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
    return <KeyChip label={control.label} />;
  }

  if (control.type === 'keys') {
    return (
      <span
        aria-label={getControlDisplayLabel(control)}
        className="control-key-set"
        role="img"
      >
        {control.labels.map((label) => <KeyChip key={label} label={label} />)}
      </span>
    );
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

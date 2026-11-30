export type ControlReferenceItem = {
  action: string;
  control: ControlDisplay;
};

export type ControlDisplay =
  | { type: 'key'; label: string }
  | {
      type: 'mouse-button';
      button: 'left' | 'middle' | 'right';
      label: string;
    }
  | { type: 'mouse-wheel'; label: string }
  /** Separate keys read together, such as [ ] or Q E; the label gives the order. */
  | { type: 'keys'; labels: string[] }
  | { type: 'combo'; parts: ControlDisplay[] };

export function createKeyCombo(...labels: string[]): ControlDisplay {
  return createControlCombo(
    ...labels.map((label) => ({ type: 'key', label } as const)),
  );
}

export function createControlCombo(
  ...parts: ControlDisplay[]
): ControlDisplay {
  return {
    type: 'combo',
    parts,
  };
}

/** Text for a control, such as "Shift + R" (or "Shift+R" with a '+' separator). */
export function getControlDisplayLabel(
  control: ControlDisplay,
  separator = ' + ',
): string {
  if (control.type === 'combo') {
    return control.parts
      .map((part) => getControlDisplayLabel(part, separator))
      .join(separator);
  }

  if (control.type === 'keys') {
    return control.labels.join(' ');
  }

  return control.label;
}

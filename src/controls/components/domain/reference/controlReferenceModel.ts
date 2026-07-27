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

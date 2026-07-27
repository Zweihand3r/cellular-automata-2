import type { CSSProperties, PointerEvent } from 'react';
import { clamp } from '../../../../utilities/numberUtils';
import type { HsvColor } from '../../../../utilities/colorUtils';
import './SaturationValueField.css';

export type SaturationValueFieldProps = {
  hsv: HsvColor;
  onChange: (patch: Partial<HsvColor>) => void;
};

export function SaturationValueField({
  hsv,
  onChange,
}: SaturationValueFieldProps) {
  const style = {
    '--color-picker-hue': `hsl(${hsv.hue} 100% 50%)`,
    '--color-picker-saturation': `${hsv.saturation}%`,
    '--color-picker-value': `${100 - hsv.value}%`,
  } as CSSProperties;

  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const saturation = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const value = 100 - clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);

    onChange({ saturation, value });
  };

  return (
    <div className="color-picker-sv-control" role="group" aria-label="Saturation and value">
      <div
        aria-hidden="true"
        className="color-picker-sv"
        style={style}
        onPointerDown={(event) => {
          if (event.button !== 0) {
            return;
          }

          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            updateFromPointer(event);
          }
        }}
        onPointerUp={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            return;
          }

          updateFromPointer(event);
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
      >
        <span className="color-picker-sv-thumb" />
      </div>
      <input
        aria-label="Saturation"
        className="color-picker-sv-accessible-input"
        max={100}
        min={0}
        step={1}
        type="range"
        value={Math.round(hsv.saturation)}
        onChange={(event) => onChange({ saturation: Number(event.currentTarget.value) })}
      />
      <input
        aria-label="Value"
        className="color-picker-sv-accessible-input"
        max={100}
        min={0}
        step={1}
        type="range"
        value={Math.round(hsv.value)}
        onChange={(event) => onChange({ value: Number(event.currentTarget.value) })}
      />
    </div>
  );
}

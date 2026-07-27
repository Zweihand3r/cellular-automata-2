import { forwardRef, useId, type ChangeEvent } from 'react';
import { useColorPickerStore } from '../../../../state/useColorPickerStore';
import { hsvToHex } from '../../../../utilities/colorUtils';
import { ButtonGroup, ButtonGroupToggle } from '../ButtonGroup';
import { PopoverSurface } from '../PopoverSurface';
import { ColorPreview } from './ColorPreview';
import { ColorPickerSlider } from './ColorPickerSlider';
import { ColorSwatches } from './ColorSwatches';
import { EyeDropperButton } from './EyeDropperButton';
import { SaturationValueField } from './SaturationValueField';
import type { ColorPickerController } from './useColorPickerController';

export type ColorPickerPanelProps = {
  ariaLabel: string;
  controller: ColorPickerController;
  position: { left: number; top: number };
};

export const ColorPickerPanel = forwardRef<HTMLDivElement, ColorPickerPanelProps>(
  function ColorPickerPanel({ ariaLabel, controller, position }, ref) {
    const colorModel = useColorPickerStore((state) => state.colorModel);
    const recentColors = useColorPickerStore((state) => state.recentColors);
    const savedColors = useColorPickerStore((state) => state.savedColors);
    const saveColor = useColorPickerStore((state) => state.saveColor);
    const setColorModel = useColorPickerStore((state) => state.setColorModel);
    const hexInputId = useId();
    const { color, hsv, rgb } = controller;
    const hueGradient = 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)';

    const handleHexChange = (event: ChangeEvent<HTMLInputElement>) => {
      controller.updateHexDraft(event.currentTarget.value);
    };

    return (
      <PopoverSurface
        ref={ref}
        aria-label={`${ariaLabel} picker`}
        className="color-picker-popover"
        role="dialog"
        style={position}
        tabIndex={-1}
      >
        <div className="color-picker-preview-row">
          <ColorPreview
            ariaLabel={`Restore previous color ${controller.initialColor.toUpperCase()}`}
            color={controller.initialColor}
            label="Previous"
            title={`Previous: ${controller.initialColor.toUpperCase()}`}
            onClick={() => controller.applyColor(controller.initialColor)}
          />
          <ColorPreview
            ariaLabel={`Current color ${color.toUpperCase()}`}
            color={color}
            label="Current"
            title={`Current: ${color.toUpperCase()}`}
          />
        </div>

        <SaturationValueField
          hsv={hsv}
          onChange={controller.updateHsv}
        />

        <ColorPickerSlider
          ariaLabel="Hue"
          gradient={hueGradient}
          max={359}
          min={0}
          value={Math.round(hsv.hue)}
          onChange={(hue) => controller.updateHsv({ hue })}
        />

        <div className="color-picker-format-row">
          <div className="color-picker-hex-control">
            <label htmlFor={hexInputId}>Hex</label>
            <input
              id={hexInputId}
              aria-label="Hex color"
              className="color-picker-hex-input"
              maxLength={7}
              spellCheck={false}
              value={controller.hexDraft.toUpperCase()}
              onBlur={controller.commitHexDraft}
              onChange={handleHexChange}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  controller.commitHexDraft();
                  event.currentTarget.blur();
                }
              }}
            />
            <EyeDropperButton onPick={controller.applyColor} />
          </div>
          <ButtonGroup ariaLabel="Color model" className="color-picker-model-tabs" fullWidth>
            <ButtonGroupToggle
              pressed={colorModel === 'rgb'}
              onToggle={() => setColorModel('rgb')}
            >
              RGB
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={colorModel === 'hsv'}
              onToggle={() => setColorModel('hsv')}
            >
              HSV
            </ButtonGroupToggle>
          </ButtonGroup>
        </div>

        <div className="color-picker-channels">
          {colorModel === 'rgb' ? (
            <>
              <ColorPickerSlider
                ariaLabel="Red"
                gradient={`linear-gradient(to right, rgb(0 ${rgb.green} ${rgb.blue}), rgb(255 ${rgb.green} ${rgb.blue}))`}
                label="R"
                max={255}
                min={0}
                value={rgb.red}
                onChange={(red) => controller.updateRgb({ red })}
              />
              <ColorPickerSlider
                ariaLabel="Green"
                gradient={`linear-gradient(to right, rgb(${rgb.red} 0 ${rgb.blue}), rgb(${rgb.red} 255 ${rgb.blue}))`}
                label="G"
                max={255}
                min={0}
                value={rgb.green}
                onChange={(green) => controller.updateRgb({ green })}
              />
              <ColorPickerSlider
                ariaLabel="Blue"
                gradient={`linear-gradient(to right, rgb(${rgb.red} ${rgb.green} 0), rgb(${rgb.red} ${rgb.green} 255))`}
                label="B"
                max={255}
                min={0}
                value={rgb.blue}
                onChange={(blue) => controller.updateRgb({ blue })}
              />
            </>
          ) : (
            <>
              <ColorPickerSlider
                ariaLabel="Hue"
                gradient={hueGradient}
                label="H"
                max={359}
                min={0}
                suffix="°"
                value={Math.round(hsv.hue)}
                onChange={(hue) => controller.updateHsv({ hue })}
              />
              <ColorPickerSlider
                ariaLabel="Saturation"
                gradient={`linear-gradient(to right, ${hsvToHex({ hue: hsv.hue, saturation: 0, value: hsv.value })}, ${hsvToHex({ hue: hsv.hue, saturation: 100, value: hsv.value })})`}
                label="S"
                max={100}
                min={0}
                suffix="%"
                value={Math.round(hsv.saturation)}
                onChange={(saturation) => controller.updateHsv({ saturation })}
              />
              <ColorPickerSlider
                ariaLabel="Value"
                gradient={`linear-gradient(to right, #000, ${hsvToHex({ hue: hsv.hue, saturation: hsv.saturation, value: 100 })})`}
                label="V"
                max={100}
                min={0}
                suffix="%"
                value={Math.round(hsv.value)}
                onChange={(value) => controller.updateHsv({ value })}
              />
            </>
          )}
        </div>

        {recentColors.length > 0 && (
          <ColorSwatches
            colors={recentColors}
            label="Recent"
            onSelect={controller.applyColor}
          />
        )}
        <ColorSwatches
          colors={savedColors}
          label="Saved"
          onAdd={() => saveColor(controller.getLatestColor())}
          onSelect={controller.applyColor}
        />

      </PopoverSurface>
    );
  },
);

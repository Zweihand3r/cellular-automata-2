import { useCallback, useEffect, useRef, useState } from 'react';
import {
  hsvToHex,
  normalizeHexColor,
  parseHexColor,
  rgbToHex,
  rgbToHsv,
  type HsvColor,
  type RgbColor,
} from '../../../../utilities/colorUtils';

export type UseColorPickerControllerOptions = {
  value: string;
  onChange: (color: string) => void;
  onCommit?: (color: string) => void;
};

export function useColorPickerController({
  onChange,
  onCommit,
  value,
}: UseColorPickerControllerOptions) {
  const color = normalizeHexColor(value) ?? '#ffffff';
  const rgb = parseHexColor(color);
  const convertedHsv = rgbToHsv(rgb);
  const [hexDraft, setHexDraft] = useState(color);
  const [initialColor, setInitialColor] = useState(color);
  const [hsv, setHsv] = useState(convertedHsv);
  const latestColorRef = useRef(color);

  useEffect(() => {
    if (color === latestColorRef.current) {
      return;
    }

    const externalHsv = rgbToHsv(parseHexColor(color));
    latestColorRef.current = color;
    setHexDraft(color);
    setHsv((currentHsv) => ({
      ...externalHsv,
      hue: externalHsv.saturation > 0 ? externalHsv.hue : currentHsv.hue,
    }));
  }, [color]);

  const emitColor = useCallback((nextColor: string) => {
    const hasChanged = nextColor !== latestColorRef.current;

    latestColorRef.current = nextColor;
    setHexDraft(nextColor);

    if (hasChanged) {
      onChange(nextColor);
    }
  }, [onChange]);

  const applyColor = useCallback((nextColor: string) => {
    const normalized = normalizeHexColor(nextColor);

    if (!normalized) {
      return;
    }

    const nextHsv = rgbToHsv(parseHexColor(normalized));
    setHsv((currentHsv) => ({
      ...nextHsv,
      hue: nextHsv.saturation > 0 ? nextHsv.hue : currentHsv.hue,
    }));
    emitColor(normalized);
  }, [emitColor]);

  const commitSession = useCallback(() => {
    const latestColor = latestColorRef.current;

    if (latestColor === initialColor) {
      return;
    }

    onCommit?.(latestColor);
  }, [initialColor, onCommit]);

  const getLatestColor = useCallback(() => latestColorRef.current, []);

  const startSession = useCallback(() => {
    setInitialColor(color);
    latestColorRef.current = color;
    setHexDraft(color);
  }, [color]);

  const cancelSession = useCallback(() => {
    const initialHsv = rgbToHsv(parseHexColor(initialColor));

    latestColorRef.current = initialColor;
    setHexDraft(initialColor);
    setHsv((currentHsv) => ({
      ...initialHsv,
      hue: initialHsv.saturation > 0 ? initialHsv.hue : currentHsv.hue,
    }));
    onChange(initialColor);
  }, [initialColor, onChange]);

  const updateHsv = (patch: Partial<HsvColor>) => {
    const nextHsv = { ...hsv, ...patch };
    setHsv(nextHsv);
    emitColor(hsvToHex(nextHsv));
  };

  const updateRgb = (patch: Partial<RgbColor>) => {
    applyColor(rgbToHex({ ...rgb, ...patch }));
  };

  const updateHexDraft = useCallback((nextDraft: string) => {
    setHexDraft(nextDraft);

    if (isCompleteHexColor(nextDraft)) {
      applyColor(nextDraft);
    }
  }, [applyColor]);

  const commitHexDraft = () => {
    const normalized = normalizeHexColor(hexDraft);

    if (!normalized) {
      setHexDraft(latestColorRef.current);
      return;
    }

    applyColor(normalized);
  };

  return {
    applyColor,
    cancelSession,
    color,
    commitHexDraft,
    commitSession,
    getLatestColor,
    hexDraft,
    hsv,
    initialColor,
    rgb,
    startSession,
    updateHexDraft,
    updateHsv,
    updateRgb,
  };
}

export type ColorPickerController = ReturnType<typeof useColorPickerController>;

function isCompleteHexColor(value: string) {
  return /^#?[0-9a-fA-F]{6}$/.test(value.trim());
}

import { useEffect } from 'react';
import { useInstrumentStore } from '../state/useInstrumentStore';

export function ThemeVariables() {
  const primaryColor = useInstrumentStore((state) => state.primaryColor);

  useEffect(() => {
    const root = document.documentElement;
    const primaryRgb = hexToRgb(primaryColor);
    const onPrimary = getReadableTextColor(primaryRgb);

    root.style.setProperty('--control-primary', primaryColor);
    root.style.setProperty('--control-primary-hover', mixHexColors(primaryColor, '#ffffff', 0.24));
    root.style.setProperty('--control-primary-subtle', toRgba(primaryRgb, 0.08));
    root.style.setProperty('--control-primary-subtle-hover', toRgba(primaryRgb, 0.14));
    root.style.setProperty('--border-primary-muted', toRgba(primaryRgb, 0.18));
    root.style.setProperty('--border-primary-hover', toRgba(primaryRgb, 0.58));
    root.style.setProperty('--border-primary-strong', toRgba(primaryRgb, 0.78));
    root.style.setProperty('--focus-primary-soft', toRgba(primaryRgb, 0.32));
    root.style.setProperty('--text-on-primary', onPrimary);
    root.style.setProperty(
      '--text-on-primary-muted',
      mixHexColors(primaryColor, onPrimary, 0.58),
    );
  }, [primaryColor]);

  return null;
}

function mixHexColors(from: string, to: string, amount: number) {
  const fromRgb = hexToRgb(from);
  const toRgb = hexToRgb(to);

  return rgbToHex(
    Math.round(fromRgb.red + (toRgb.red - fromRgb.red) * amount),
    Math.round(fromRgb.green + (toRgb.green - fromRgb.green) * amount),
    Math.round(fromRgb.blue + (toRgb.blue - fromRgb.blue) * amount),
  );
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '');
  const value = Number.parseInt(normalized, 16);

  return {
    red: (value >> 16) & 255,
    green: (value >> 8) & 255,
    blue: value & 255,
  };
}

function toRgba(
  { red, green, blue }: ReturnType<typeof hexToRgb>,
  alpha: number,
) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function getReadableTextColor({ red, green, blue }: ReturnType<typeof hexToRgb>) {
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;

  return luminance > 0.56 ? '#10150f' : '#e9eef0';
}

function rgbToHex(red: number, green: number, blue: number) {
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function toHex(value: number) {
  return value.toString(16).padStart(2, '0');
}

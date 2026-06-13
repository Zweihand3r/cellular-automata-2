import { useEffect } from 'react';
import { useInstrumentStore } from '../state/useInstrumentStore';

export function ThemeVariables() {
  const primaryColor = useInstrumentStore((state) => state.primaryColor);

  useEffect(() => {
    const root = document.documentElement;

    root.style.setProperty('--control-primary', primaryColor);
    root.style.setProperty('--control-primary-hover', mixHexColors(primaryColor, '#ffffff', 0.24));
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

function rgbToHex(red: number, green: number, blue: number) {
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function toHex(value: number) {
  return value.toString(16).padStart(2, '0');
}

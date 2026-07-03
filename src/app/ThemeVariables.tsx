import { useEffect } from 'react';
import { useUiStore } from '../state/useUiStore';
import { mixHexColors, parseHexColor, toRgba, type RgbColor } from '../utilities/colorUtils';

export function ThemeVariables() {
  const primaryColor = useUiStore((state) => state.primaryColor);

  useEffect(() => {
    const root = document.documentElement;
    const primaryRgb = parseHexColor(primaryColor);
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

function getReadableTextColor({ red, green, blue }: RgbColor) {
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;

  return luminance > 0.56 ? '#10150f' : '#e9eef0';
}

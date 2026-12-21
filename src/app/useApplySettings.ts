import { useEffect } from 'react';
import { useSystemDark } from '../lib/useSystemDark';
import { FONT_SIZES, resolveTheme, useSettings } from '../store/settings';

/** Setter tema og tekststørrelse på <html>. */
export function useApplySettings() {
  const theme = useSettings((s) => s.theme);
  const fontSize = useSettings((s) => s.fontSize);
  const systemDark = useSystemDark();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolveTheme(theme, systemDark);
    root.style.setProperty('--fs', FONT_SIZES[fontSize]);
  }, [theme, fontSize, systemDark]);
}

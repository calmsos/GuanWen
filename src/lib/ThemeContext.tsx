import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'default' | 'warm' | 'cool' | 'ink';

interface ThemeState {
  themeMode: ThemeMode;
  colorScheme: ColorScheme;
  resolvedTheme: 'light' | 'dark';
}

interface ThemeContextValue extends ThemeState {
  setThemeMode: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
}

const STORAGE_KEY = 'guanwen_theme';

function loadTheme(): ThemeState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return { themeMode: 'light', colorScheme: 'default', resolvedTheme: 'light' };
}

const THEME_COLORS: Record<string, Record<string, Record<string, string>>> = {
  light: {
    default: {
      '--bg': '#FBFBE2',
      '--bg-dim': '#DBDCC3',
      '--bg-container-low': '#F5F5DC',
      '--bg-container': '#EFEFD7',
      '--bg-container-high': '#EAEAD1',
      '--bg-container-highest': '#E4E4CC',
      '--bg-bright': '#FBFBE2',
      '--surface-variant': '#E4E4CC',
      '--text-primary': '#1B1D0E',
      '--text-secondary': '#54433A',
      '--text-muted': '#877369',
      '--primary': '#6C2F00',
      '--on-primary': '#FFFFFF',
      '--primary-container': '#FFDBC9',
      '--on-primary-container': '#321200',
      '--secondary': '#2552CA',
      '--on-secondary': '#FFFFFF',
      '--secondary-container': '#DCE1FF',
      '--on-secondary-container': '#00164E',
      '--tertiary': '#850526',
      '--on-tertiary': '#FFFFFF',
      '--tertiary-container': '#FFDADB',
      '--error': '#BA1A1A',
      '--on-error': '#FFFFFF',
      '--error-container': '#FFDAD6',
      '--inverse-surface': '#303221',
      '--inverse-on-surface': '#F2F2D9',
      '--inverse-primary': '#FFB68C',
      '--outline': '#877369',
      '--outline-variant': '#DAC2B6',
    },
    warm: {
      '--bg': '#FFF8F0',
      '--bg-dim': '#F0E8DC',
      '--bg-container-low': '#FEF2E8',
      '--bg-container': '#F8ECE0',
      '--bg-container-high': '#F0E4D6',
      '--bg-container-highest': '#E8DCCC',
      '--bg-bright': '#FFF8F0',
      '--surface-variant': '#F0E4D6',
      '--text-primary': '#2C1810',
      '--text-secondary': '#6B4C3E',
      '--text-muted': '#9E7F70',
      '--primary': '#A0421A',
      '--on-primary': '#FFFFFF',
      '--primary-container': '#FFE1CC',
      '--on-primary-container': '#3C1500',
      '--secondary': '#C87D3A',
      '--on-secondary': '#FFFFFF',
      '--secondary-container': '#FFE1CC',
      '--on-secondary-container': '#3C1500',
      '--tertiary': '#7A3B1E',
      '--on-tertiary': '#FFFFFF',
      '--tertiary-container': '#FFDBCD',
      '--error': '#BA1A1A',
      '--on-error': '#FFFFFF',
      '--error-container': '#FFDAD6',
      '--inverse-surface': '#3C2A20',
      '--inverse-on-surface': '#F2EDE5',
      '--inverse-primary': '#FFB68C',
      '--outline': '#9E7F70',
      '--outline-variant': '#E8DCCC',
    },
    cool: {
      '--bg': '#EEF4F8',
      '--bg-dim': '#D6E0E8',
      '--bg-container-low': '#E8F0F6',
      '--bg-container': '#E0EAF0',
      '--bg-container-high': '#D8E2EA',
      '--bg-container-highest': '#D0DAE2',
      '--bg-bright': '#EEF4F8',
      '--surface-variant': '#D8E2EA',
      '--text-primary': '#1A2A3C',
      '--text-secondary': '#3D5568',
      '--text-muted': '#6E879A',
      '--primary': '#1A5C8A',
      '--on-primary': '#FFFFFF',
      '--primary-container': '#D1E4F8',
      '--on-primary-container': '#001E3A',
      '--secondary': '#2D6DB5',
      '--on-secondary': '#FFFFFF',
      '--secondary-container': '#D1E4F8',
      '--on-secondary-container': '#001E3A',
      '--tertiary': '#3D6B7A',
      '--on-tertiary': '#FFFFFF',
      '--tertiary-container': '#D1ECF6',
      '--error': '#BA1A1A',
      '--on-error': '#FFFFFF',
      '--error-container': '#FFDAD6',
      '--inverse-surface': '#1A2A3C',
      '--inverse-on-surface': '#E8F0F8',
      '--inverse-primary': '#9ECAF0',
      '--outline': '#6E879A',
      '--outline-variant': '#C8D6E2',
    },
    ink: {
      '--bg': '#F0EDE6',
      '--bg-dim': '#D8D4CC',
      '--bg-container-low': '#EAE6DE',
      '--bg-container': '#E2DED6',
      '--bg-container-high': '#DAD6CE',
      '--bg-container-highest': '#D2CEC6',
      '--bg-bright': '#F0EDE6',
      '--surface-variant': '#D2CEC6',
      '--text-primary': '#1A1A18',
      '--text-secondary': '#4A4A46',
      '--text-muted': '#7A7A74',
      '--primary': '#3A3A36',
      '--on-primary': '#FFFFFF',
      '--primary-container': '#E0DDD6',
      '--on-primary-container': '#1A1A16',
      '--secondary': '#5A5A54',
      '--on-secondary': '#FFFFFF',
      '--secondary-container': '#E0DDD6',
      '--on-secondary-container': '#1A1A16',
      '--tertiary': '#6A6A62',
      '--on-tertiary': '#FFFFFF',
      '--tertiary-container': '#E8E5DE',
      '--error': '#8A3A3A',
      '--on-error': '#FFFFFF',
      '--error-container': '#F0E0DE',
      '--inverse-surface': '#2A2A26',
      '--inverse-on-surface': '#F0EDE6',
      '--inverse-primary': '#B0ACA2',
      '--outline': '#7A7A74',
      '--outline-variant': '#D2CEC6',
    },
  },
  dark: {
    default: {
      '--bg': '#131410',
      '--bg-dim': '#1B1D18',
      '--bg-container-low': '#1E201A',
      '--bg-container': '#232520',
      '--bg-container-high': '#2E3028',
      '--bg-container-highest': '#393B32',
      '--bg-bright': '#3A3C32',
      '--surface-variant': '#484A3E',
      '--text-primary': '#E4E2D4',
      '--text-secondary': '#C4C0B4',
      '--text-muted': '#928E82',
      '--primary': '#FFB68C',
      '--on-primary': '#4A2500',
      '--primary-container': '#753401',
      '--on-primary-container': '#FFDBC9',
      '--secondary': '#B6C4FF',
      '--on-secondary': '#002E8A',
      '--secondary-container': '#003BAF',
      '--on-secondary-container': '#DCE1FF',
      '--tertiary': '#FFB2B6',
      '--on-tertiary': '#5E0018',
      '--tertiary-container': '#8E0F2B',
      '--on-tertiary-container': '#FFDADB',
      '--error': '#FFB4AB',
      '--on-error': '#690005',
      '--error-container': '#93000A',
      '--inverse-surface': '#E4E2D4',
      '--inverse-on-surface': '#1B1D18',
      '--inverse-primary': '#6C2F00',
      '--outline': '#928E82',
      '--outline-variant': '#484A3E',
    },
    warm: {
      '--bg': '#1C1410',
      '--bg-dim': '#241C18',
      '--bg-container-low': '#28201A',
      '--bg-container': '#2E2620',
      '--bg-container-high': '#383028',
      '--bg-container-highest': '#423A32',
      '--bg-bright': '#443C34',
      '--surface-variant': '#50483E',
      '--text-primary': '#F0E0D8',
      '--text-secondary': '#D0C0B6',
      '--text-muted': '#A09086',
      '--primary': '#FFB68C',
      '--on-primary': '#4A2200',
      '--primary-container': '#7A3610',
      '--on-primary-container': '#FFE1CC',
      '--secondary': '#E8B88C',
      '--on-secondary': '#4A2200',
      '--secondary-container': '#A06030',
      '--on-secondary-container': '#FFE1CC',
      '--tertiary': '#FFB8A0',
      '--on-tertiary': '#5E2010',
      '--tertiary-container': '#8E4028',
      '--on-tertiary-container': '#FFDBCD',
      '--inverse-surface': '#F0E0D8',
      '--inverse-on-surface': '#241C18',
      '--inverse-primary': '#A0421A',
      '--outline': '#A09086',
      '--outline-variant': '#50483E',
    },
    cool: {
      '--bg': '#0E1A24',
      '--bg-dim': '#16222E',
      '--bg-container-low': '#1A2632',
      '--bg-container': '#1E2C3A',
      '--bg-container-high': '#283644',
      '--bg-container-higher': '#324050',
      '--surface-container-highest': '#3C4A5A',
      '--bg-bright': '#3E4C5C',
      '--surface-variant': '#4A5A6C',
      '--text-primary': '#D8E4F0',
      '--text-secondary': '#B8C8D8',
      '--text-muted': '#8AA0B6',
      '--primary': '#9ECAF0',
      '--on-primary': '#002E5A',
      '--primary-container': '#00487A',
      '--on-primary-container': '#D1E4F8',
      '--secondary': '#9ECAF0',
      '--on-secondary': '#002E5A',
      '--secondary-container': '#00487A',
      '--on-secondary-container': '#D1E4F8',
      '--tertiary': '#9ECAF0',
      '--on-tertiary': '#002E5A',
      '--tertiary-container': '#00487A',
      '--on-tertiary-container': '#D1ECF6',
      '--inverse-surface': '#D8E4F0',
      '--inverse-on-surface': '#16222E',
      '--inverse-primary': '#1A5C8A',
      '--outline': '#8AA0B6',
      '--outline-variant': '#4A5A6C',
    },
    ink: {
      '--bg': '#141410',
      '--bg-dim': '#1C1C18',
      '--bg-container-low': '#20201A',
      '--bg-container': '#262620',
      '--bg-container-high': '#303028',
      '--bg-container-highest': '#3A3A32',
      '--bg-bright': '#3C3C34',
      '--surface-variant': '#4A4A40',
      '--text-primary': '#E0E0D8',
      '--text-secondary': '#C0C0B6',
      '--text-muted': '#92928A',
      '--primary': '#B0B0A8',
      '--on-primary': '#2A2A24',
      '--primary-container': '#4A4A42',
      '--on-primary-container': '#E0E0D8',
      '--secondary': '#9A9A90',
      '--on-secondary': '#2A2A24',
      '--secondary-container': '#4A4A42',
      '--on-secondary-container': '#E0E0D8',
      '--tertiary': '#A0A096',
      '--on-tertiary': '#2A2A24',
      '--tertiary-container': '#4A4A42',
      '--on-tertiary-container': '#E8E8E0',
      '--inverse-surface': '#E0E0D8',
      '--inverse-on-surface': '#1C1C18',
      '--inverse-primary': '#3A3A36',
      '--outline': '#92928A',
      '--outline-variant': '#4A4A40',
    },
  },
};

const CSS_VAR_MAP: Record<string, string> = {
  '--bg': 'background',
  '--bg-dim': 'surface-dim',
  '--bg-container-low': 'surface-container-low',
  '--bg-container': 'surface-container',
  '--bg-container-high': 'surface-container-high',
  '--bg-container-highest': 'surface-container-highest',
  '--bg-bright': 'surface-bright',
  '--surface-variant': 'surface-variant',
  '--text-primary': 'on-surface',
  '--text-secondary': 'on-surface-variant',
  '--text-muted': 'outline',
  '--primary': 'primary',
  '--on-primary': 'on-primary',
  '--primary-container': 'primary-container',
  '--on-primary-container': 'on-primary-container',
  '--secondary': 'secondary',
  '--on-secondary': 'on-secondary',
  '--secondary-container': 'secondary-container',
  '--on-secondary-container': 'on-secondary-container',
  '--tertiary': 'tertiary',
  '--on-tertiary': 'on-tertiary',
  '--tertiary-container': 'tertiary-container',
  '--on-tertiary-container': 'on-tertiary-container',
  '--error': 'error',
  '--on-error': 'on-error',
  '--error-container': 'error-container',
  '--inverse-surface': 'inverse-surface',
  '--inverse-on-surface': 'inverse-on-surface',
  '--inverse-primary': 'inverse-primary',
  '--outline': 'outline',
  '--outline-variant': 'outline-variant',
};

function applyThemeVars(themeMode: ThemeMode, colorScheme: ColorScheme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolvedTheme: 'light' | 'dark' = 
    themeMode === 'dark' ? 'dark' : 
    themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : 'light';

  const colors = THEME_COLORS[resolvedTheme][colorScheme];
  const root = document.documentElement;

  root.classList.remove('light', 'dark', 'default', 'warm', 'cool', 'ink');
  root.classList.add(resolvedTheme, colorScheme);
  root.style.colorScheme = resolvedTheme;

  for (const [varName, value] of Object.entries(colors)) {
    const tailwindName = CSS_VAR_MAP[varName];
    root.style.setProperty(`--color-${tailwindName}`, value);
  }

  root.style.setProperty('--color-background', resolvedTheme === 'dark' ? colors['--bg'] : colors['--bg']);
  root.style.setProperty('--color-on-background', colors['--text-primary']);

  return { resolvedTheme };
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ThemeState>(() => {
    const saved = loadTheme();
    const applied = applyThemeVars(saved.themeMode, saved.colorScheme);
    return { ...saved, resolvedTheme: applied.resolvedTheme };
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (state.themeMode === 'system') {
        const applied = applyThemeVars('system', state.colorScheme);
        setState(prev => ({ ...prev, resolvedTheme: applied.resolvedTheme }));
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [state.themeMode, state.colorScheme]);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    const applied = applyThemeVars(themeMode, state.colorScheme);
    const newState = { ...state, themeMode, resolvedTheme: applied.resolvedTheme };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    setState(newState);
  }, [state]);

  const setColorScheme = useCallback((colorScheme: ColorScheme) => {
    const applied = applyThemeVars(state.themeMode, colorScheme);
    const newState = { ...state, colorScheme, resolvedTheme: applied.resolvedTheme };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    setState(newState);
  }, [state]);

  return (
    <ThemeContext.Provider value={{ ...state, setThemeMode, setColorScheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
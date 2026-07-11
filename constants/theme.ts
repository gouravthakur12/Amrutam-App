import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#12263A',
    textMuted: '#4D6277',
    background: '#F5F7FA',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    inputBorder: '#DEE5ED',
    primary: '#0E8D74',
    tint: '#0E8D74',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0E8D74',
    chipBg: '#FFFFFF',
    chipText: '#334155',
    sectionBg: '#F5F7FA',
    error: '#8A1C1C',
  },
  dark: {
    text: '#E8F0F7',
    textMuted: '#8FA3B5',
    background: '#0F1923',
    surface: '#1A2634',
    border: '#253347',
    inputBorder: '#2C3E50',
    primary: '#0E8D74',
    tint: '#0E8D74',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#0E8D74',
    chipBg: '#1A2634',
    chipText: '#C8D8E8',
    sectionBg: '#0F1923',
    error: '#A33A3A',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

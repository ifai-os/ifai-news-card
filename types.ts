
export interface ThemeConfig {
  id: string;
  name: string;
  bgClass: string;
  containerClass: string;
  titleClass: string;
  itemClass: string;
  linkClass: string;
  footerClass: string;
  fontFamily: 'font-sans' | 'font-serif' | 'font-mono';
  accentColor: string;
  showWatermark: boolean;
  isCustom?: boolean;
  avatarDecoration?: string; // e.g., an emoji or a specific icon name
  /** 纯色值：封面、金句和公众号排版用（公众号只认行内样式，Tailwind 类名带不过去）。 */
  palette?: ThemePalette;
}

export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export type TextAlignment = 'left' | 'center';

export interface GeneratedContent {
  title: string;
  items: Array<{
    id: string;
    text: string;
    link?: string;
  }>;
  markdown: string;
}

export interface WatermarkSettings {
  show: boolean;
  size: number;
  gap: number;
  opacity: number;
}

export interface ModelOption {
  id: string;
  name: string;
  badge: string;
  description: string;
  type: 'flash' | 'pro' | 'lite';
}
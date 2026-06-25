export interface Proverb {
  id: string;
  proverb: string;
  translation: string;
  reflection: string;
  category: string;
  isCustom?: boolean;
  detailedExplanation?: string;
}

export type ThemeType = 'obsidian' | 'amber' | 'sunset' | 'indigo' | 'sahara' | 'moss';
export type BorderStyleType = 'none' | 'thin' | 'ornate' | 'double';
export type FontSizeType = 'sm' | 'md' | 'lg' | 'xl';

export interface CardStyle {
  theme: ThemeType;
  showTranslation: boolean;
  showReflection: boolean;
  borderStyle: BorderStyleType;
  fontSize: FontSizeType;
  author: string;
}

export const CATEGORY_LABELS: Record<string, string> = {
  'Gaskiya & Amana': 'Gaskiya & Amana (Truth & Trust)',
  'Hakuri & Zaman Lafiya': 'Hakuri & Zaman Lafiya (Patience & Peace)',
  'Zumunci & Kauna': 'Zumunci & Kauna (Relationships & Love)',
  'Rayuwa & Hikima': 'Rayuwa & Hikima (Life & Wisdom)',
};

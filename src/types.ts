export interface NewsArticle {
  title: string;
  abstract: string;
  url: string;
  byline: string;
  published_date: string;
  section: string;
  multimedia: {
    url: string;
    format: string;
    height: number;
    width: number;
    type: string;
    subtype: string;
    caption: string;
    copyright: string;
  }[] | null;
}

export interface TranslatedArticle extends NewsArticle {
  translatedTitle?: string;
  translatedAbstract?: string;
}

export type Language = 'en' | 'ar';

export interface AppState {
  articles: TranslatedArticle[];
  loading: boolean;
  error: string | null;
  language: Language;
  category: string;
}

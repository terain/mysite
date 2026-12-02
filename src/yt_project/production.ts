// Общие типы раздела «Продакшн» у ниш yt_project. Данные — production<Ниша>.ts, реестр — productions.ts.
export interface Section {
  title: string;
  items: string[];
}

export type ProdKind = 'template' | 'tool' | '100h' | '30d' | 'season';

export interface ProdCard {
  slug: string;
  title: string;
  summary: string;
  /** Категория; проставляется в `cards` по массиву */
  kind?: ProdKind;
  /** Только у карточек выпусков/сезонов */
  status?: 'идея' | 'разработка' | 'съёмка' | 'монтаж' | 'вышел';
  sections: Section[];
}

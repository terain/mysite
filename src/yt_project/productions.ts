// Реестр разделов «Продакшн»: /yt_project/<ниша>/production. Ниша получает раздел, если она здесь есть.
import type { ProdCard, ProdKind } from './production';
import { cards as cards100h } from './production100h';
import { cards as cardsAiPlays } from './productionAiPlays';
import { cards as cardsManga } from './productionManga';

export interface Production {
  /** Подпись на кнопке «Продакшн» на странице ниши */
  sub: string;
  /** Группы на странице раздела; пустой заголовок — без подписи */
  groups: { title: string; kinds: ProdKind[] }[];
  cards: ProdCard[];
}

export const productions: Record<string, Production> = {
  '100h': {
    sub: 'шаблон выпуска и карточки хобби',
    groups: [
      { title: '', kinds: ['template', 'tool'] },
      { title: '30 дней', kinds: ['30d'] },
      { title: '100 часов', kinds: ['100h'] },
    ],
    cards: cards100h,
  },
  'ai-plays': {
    sub: 'шаблон сезона, движок «управляющий + пешки» и карточки игр',
    groups: [
      { title: '', kinds: ['template', 'tool'] },
      { title: 'Сезоны', kinds: ['season'] },
    ],
    cards: cardsAiPlays,
  },
  'manga-dub': {
    sub: 'шаблон главы и конвейер: перевод, раскраска, озвучка, монтаж',
    groups: [{ title: '', kinds: ['template', 'tool'] }],
    cards: cardsManga,
  },
};

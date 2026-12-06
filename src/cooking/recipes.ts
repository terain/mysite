// Рецепты для /backend/cooking. Фото — public/cooking/<slug>.webp.
export interface Recipe {
  slug: string;
  title: string;
  servings: number;
  ingredients: { name: string; amount: string }[];
  steps: string[];
  photo: { alt: string };
  /** Откуда рецепт: ссылка в самом низу плашки, чтобы свериться с подробным рецептом. */
  source?: { name: string; url: string };
}

export const recipes: Recipe[] = [
  {
    slug: 'pancakes',
    title: 'Панкейки',
    servings: 15,
    ingredients: [
      { name: 'Пшеничная мука', amount: '1000 г' },
      { name: 'Молоко', amount: '1000 мл' },
      { name: 'Яйца', amount: '5 шт.' },
      { name: 'Сахар', amount: '10 ст. л.' },
      { name: 'Подсолнечное масло (или растопленное сливочное)', amount: '15 ст. л.' },
      { name: 'Соль', amount: '2,5 ч. л.' },
      { name: 'Разрыхлитель для выпечки', amount: '1 пачка на 1 кг муки' },
    ],
    steps: [
      'Взбить яйца с сахаром и солью.',
      'Влить молоко и масло (подсолнечное или растопленное сливочное), перемешать.',
      'Муку смешать с разрыхлителем, всыпать в жидкую часть и размешать до однородного густого теста без комков. Дать постоять 10 минут.',
      'Разогреть сковороду с антипригарным покрытием, масло не нужно. Выливать тесто по 2–3 ст. л., огонь средний.',
      'Когда сверху появятся пузырьки (1,5–2 минуты), перевернуть и жарить ещё около минуты.',
    ],
    photo: { alt: 'Стопка панкейков с сиропом и малиной' },
    source: { name: 'art-lunch.ru', url: 'https://art-lunch.ru/recipe/pankejki_foto/' },
  },
];

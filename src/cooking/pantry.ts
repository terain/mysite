// Кладовка на /backend/cooking: карточки-картинки по мини-группам. Нажатие делает карточку серой
// с подписью «Отсутствует», такие продукты собираются в список «Купить».
// Картинки — public/cooking/pantry/<id>.webp (мука, сахар, яйца, молоко, masa krówkowa, кукуруза, ананас — фото от владельца сайта;
// мясо — фото от владельца сайта (реклама Biedronka, обрезана); остальное — Open Food Facts, CC BY-SA; желе — ecsmedia.pl).
export interface PantryItem {
  id: string;
  name: string; // для списка покупок и подсказки
}

export const pantry: { group: string; items: PantryItem[] }[] = [
  {
    group: 'Выпечка',
    items: [
      { id: 'flour', name: 'Мука (спайка 10 шт.)' },
      { id: 'sugar', name: 'Сахар (спайка 10 шт.)' },
      { id: 'milk', name: 'Молоко (упаковка 12 × 1 л)' },
      { id: 'eggs', name: 'Яйца (30 шт.)' },
    ],
  },
  {
    group: 'Порошки',
    items: [
      { id: 'jelly', name: 'Желе' },
      { id: 'gelatin', name: 'Желатин' },
      { id: 'bakingpowder', name: 'Разрыхлитель' },
      { id: 'cream', name: 'Порошковый крем' },
      { id: 'spices', name: 'Приправы' },
    ],
  },
  {
    group: 'Консервы',
    items: [
      { id: 'kajmak', name: 'Masa krówkowa' },
      { id: 'corn', name: 'Кукуруза' },
      { id: 'pineapple', name: 'Ананас' },
      { id: 'tuna', name: 'Тунец' },
      { id: 'celery', name: 'Селера' },
      { id: 'mayo', name: 'Майонез' },
      { id: 'tomato', name: 'Томат' },
    ],
  },
  {
    group: 'Морозилка',
    items: [
      { id: 'fries', name: 'Картошка фри для аэрогриля (1 кг)' },
      { id: 'meat', name: 'Свиная лопатка (≈1 кг)' },
      { id: 'puff', name: 'Слоёное тесто (ciasto francuskie)' },
    ],
  },
];

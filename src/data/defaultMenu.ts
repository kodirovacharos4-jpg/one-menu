import type { MenuData } from '../types/menu.ts';

export const STUDIO_DISH_GALLERY: Array<{ label: string; url: string }> = [
  {
    label: 'Чайханский плов',
    url: '/src/assets/images/dish_plov_royal_1796549999386.jpg',
  },
  {
    label: 'Казан-кабоб из баранины',
    url: '/src/assets/images/dish_kazan_kabob_1796549997522.jpg',
  },
  {
    label: 'Стейк рибай',
    url: '/src/assets/images/dish_steak_ribeye_1796549999517.jpg',
  },
  {
    label: 'Брускетта с лососем',
    url: '/src/assets/images/dish_salmon_bruschetta_1796549998399.jpg',
  },
  {
    label: 'Тирамису с золотом',
    url: '/src/assets/images/dish_tiramisu_gold_1796549999457.jpg',
  },
  {
    label: 'Марокканский чай',
    url: '/src/assets/images/dish_moroccan_tea_1796549999847.jpg',
  },
];

export const DEFAULT_MENU_DATA: MenuData = {
  restaurant: {
    id: 'chorsu-bistro',
    name: 'Chorsu Bistro & Grill',
    tagline: 'Авторская восточная и европейская кухня на открытом огне',
    address: 'Ташкент, ул. Тараса Шевченко, 24',
    hours: 'Ежедневно 10:00 — 23:30',
    currency: 'сум',
    serviceFeePercent: 10,
    template: 'gourmet-dark',
    hideUnavailableInGuest: true,
    updatedAt: '2026-12-06T09:00:00.000Z',
  },
  categories: [
    { id: 'cat-hot', name: 'Горячие блюда', order: 0 },
    { id: 'cat-grill', name: 'На мангале', order: 1 },
    { id: 'cat-starters', name: 'Закуски', order: 2 },
    { id: 'cat-desserts', name: 'Десерты', order: 3 },
    { id: 'cat-drinks', name: 'Напитки', order: 4 },
  ],
  dishes: [
    {
      id: 'dish-1',
      categoryId: 'cat-hot',
      name: 'Ташкентский праздничный плов',
      description:
        'Томлёный в чугунном казане рис лазер с нежной говядиной, жёлтой морковью и печёным чесноком. Подаётся со свежим салатом ачичук.',
      ingredients: 'рис лазер, мраморная говядина, жёлтая морковь, нут, изюм, зира, печёный чеснок',
      price: 68000,
      weight: '380 г',
      imageUrl: '/src/assets/images/dish_plov_royal_1796549999386.jpg',
      meatType: 'beef',
      spiceLevel: 'medium',
      isAvailable: true,
      isPopular: true,
    },
    {
      id: 'dish-2',
      categoryId: 'cat-grill',
      name: 'Казан-кабоб из каре ягнёнка',
      description:
        'Сочные бараньи рёбрышки с хрустящим молодым картофелем, запечённые в ароматном масле со специями и свежей зеленью.',
      ingredients: 'каре ягнёнка, беби-картофель, красный лук, кинза, кориандр, зира, сумах',
      price: 112000,
      weight: '420 г',
      imageUrl: '/src/assets/images/dish_kazan_kabob_1796549997522.jpg',
      meatType: 'lamb',
      spiceLevel: 'medium',
      isAvailable: true,
      isPopular: true,
    },
    {
      id: 'dish-3',
      categoryId: 'cat-grill',
      name: 'Стейк рибай с розмарином',
      description:
        'Классический отруб зернового откорма прожарки medium rare на древесных углях с обожжёнными томатами черри и соусом демиглас.',
      ingredients: 'говядина рибай, томаты черри, розмарин, соус демиглас, морская соль, чёрный перец',
      price: 185000,
      weight: '320 г',
      imageUrl: '/src/assets/images/dish_steak_ribeye_1796549999517.jpg',
      meatType: 'beef',
      spiceLevel: 'hot',
      isAvailable: true,
      isPopular: false,
    },
    {
      id: 'dish-4',
      categoryId: 'cat-starters',
      name: 'Брускетта с лососем и рикоттой',
      description:
        'Хрустящий ремесленный тартин на закваске с нежным муссом из рикотты и укропа, слабосолёным лососем и каперсами.',
      ingredients: 'хлеб тартин, филе лосося, сыр рикотта, каперсы, микрозелень, лимонная цедра',
      price: 58000,
      weight: '210 г',
      imageUrl: '/src/assets/images/dish_salmon_bruschetta_1796549998399.jpg',
      meatType: 'fish',
      spiceLevel: 'none',
      isAvailable: true,
      isPopular: false,
    },
    {
      id: 'dish-5',
      categoryId: 'cat-desserts',
      name: 'Тирамису с тёмным какао',
      description:
        'Воздушный крем из маскарпоне и печенье савоярди, пропитанные свежесваренным эспрессо, под вуалью горького какао.',
      ingredients: 'сыр маскарпоне, печенье савоярди, эспрессо, какао, сливки, тёмный шоколад',
      price: 49000,
      weight: '170 г',
      imageUrl: '/src/assets/images/dish_tiramisu_gold_1796549999457.jpg',
      meatType: 'meatless',
      spiceLevel: 'none',
      isAvailable: true,
      isPopular: true,
    },
    {
      id: 'dish-6',
      categoryId: 'cat-drinks',
      name: 'Марокканский цитрусовый чай',
      description:
        'Согревающий авторский чай на основе отборного зелёного листа с апельсином, свежей мятой, корицей и бадьяном.',
      ingredients: 'зелёный чай, свежая мята, апельсин, палочка корицы, бадьян, тростниковый сахар',
      price: 38000,
      weight: '750 мл',
      imageUrl: '/src/assets/images/dish_moroccan_tea_1796549999847.jpg',
      meatType: 'meatless',
      spiceLevel: 'none',
      isAvailable: true,
      isPopular: false,
    },
  ],
};

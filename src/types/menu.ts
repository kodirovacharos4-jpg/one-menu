export type TemplateId = 'gourmet-dark' | 'cream-bistro' | 'editorial-minimal';

export type MeatType = 'beef' | 'lamb' | 'poultry' | 'fish' | 'meatless';

export type SpiceLevel = 'none' | 'medium' | 'hot';

export interface MenuCategory {
  id: string;
  name: string;
  order: number;
}

export interface Dish {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  ingredients: string;
  price: number;
  weight: string;
  imageUrl: string;
  meatType: MeatType;
  spiceLevel: SpiceLevel;
  isAvailable: boolean;
  isPopular: boolean;
}

export interface RestaurantProfile {
  id: string;
  name: string;
  tagline: string;
  address: string;
  hours: string;
  currency: string;
  serviceFeePercent: number;
  template: TemplateId;
  hideUnavailableInGuest: boolean;
  updatedAt: string;
}

export interface MenuData {
  restaurant: RestaurantProfile;
  categories: MenuCategory[];
  dishes: Dish[];
}

export interface CartItem {
  dishId: string;
  quantity: number;
}

export const MEAT_LABELS: Record<MeatType, string> = {
  beef: 'Говядина',
  lamb: 'Баранина',
  poultry: 'Птица',
  fish: 'Рыба',
  meatless: 'Без мяса',
};

export const SPICE_LABELS: Record<SpiceLevel, string> = {
  none: 'Не острое',
  medium: 'Умеренно острое',
  hot: 'Острое',
};

export const TEMPLATE_LABELS: Record<TemplateId, { title: string; subtitle: string }> = {
  'gourmet-dark': {
    title: 'Графит и золото',
    subtitle: 'Тёмный премиум-ресторан с кремовыми карточками',
  },
  'cream-bistro': {
    title: 'Тёплый крем',
    subtitle: 'Светлое уютное бистро для дневной подачи',
  },
  'editorial-minimal': {
    title: 'Эдиториал',
    subtitle: 'Контрастный гастрономический журнал',
  },
};

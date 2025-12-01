/**
 * Вспомогательные функции
 */

/**
 * Генерация случайного цвета
 */
export const getRandomColor = (): string => {
  const colors = [
    '#E3F2FD', '#FCE4EC', '#FFF3E0', '#E8F5E9', '#F3E5F5',
    '#E0F2F1', '#FFF9C4', '#FFEBEE', '#E1F5FE', '#F1F8E9',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

/**
 * Форматирование даты
 */
export const formatDate = (timestamp: number, locale: string = 'ru-RU'): string => {
  return new Date(timestamp).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Форматирование даты и времени
 */
export const formatDateTime = (timestamp: number, locale: string = 'ru-RU'): string => {
  return new Date(timestamp).toLocaleString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Склонение числительных (русский язык)
 */
export const pluralize = (
  count: number,
  one: string,
  few: string,
  many: string,
): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return few;
  }
  return many;
};

/**
 * Получить название транспорта с иконкой
 */
export const getTransportIcon = (transportType: string): string => {
  const icons: Record<string, string> = {
    walk: 'directions-walk',
    car: 'directions-car',
    train: 'train',
    plane: 'flight',
    bus: 'directions-bus',
    bike: 'directions-bike',
    ship: 'directions-boat',
  };
  return icons[transportType] || 'help';
};

/**
 * Проверка валидности координат
 */
export const isValidCoordinate = (lat: number, lng: number): boolean => {
  return (
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !isNaN(lat) &&
    !isNaN(lng)
  );
};

/**
 * Генерация уникального ID (более надежная версия без crypto)
 */
export const generateId = (): string => {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).substr(2, 9) +
    Math.random().toString(36).substr(2, 9)
  );
};


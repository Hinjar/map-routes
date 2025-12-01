/**
 * Типы транспорта между ключевыми точками
 */
export enum TransportType {
  WALK = 'walk',
  CAR = 'car',
  TRAIN = 'train',
  PLANE = 'plane',
  BUS = 'bus',
  BIKE = 'bike',
  SHIP = 'ship',
}

/**
 * Координаты на карте
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Фотография
 */
export interface Photo {
  id: string;
  uri: string;
  isMain: boolean; // Основное фото для отображения на карте
  timestamp: number;
}

/**
 * Ключевая точка - минимальная единица
 */
export interface KeyPoint {
  id: string;
  title: string;
  description?: string;
  address: string;
  coordinates: Coordinates;
  photos: Photo[];
  createdAt: number;
  updatedAt: number;
}

/**
 * Связь между точками с типом транспорта
 */
export interface PointConnection {
  fromPointId: string;
  toPointId: string;
  transportType: TransportType;
}

/**
 * Точка GPS трека (для записи маршрута)
 */
export interface TrackPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  altitude?: number;
  speed?: number;
  accuracy?: number;
}

/**
 * Маршрут - состоит из ключевых точек
 */
export interface Route {
  id: string;
  title: string;
  description?: string;
  date: number; // Timestamp
  pointIds: string[]; // Упорядоченный массив ID ключевых точек
  connections: PointConnection[]; // Связи между точками
  trackPoints?: TrackPoint[]; // GPS трек записанного маршрута
  isRecording?: boolean; // Идет ли сейчас запись
  recordingStartTime?: number; // Время начала записи
  distance?: number; // Общая дистанция в метрах
  duration?: number; // Длительность в миллисекундах
  createdAt: number;
  updatedAt: number;
}

/**
 * Путешествие - состоит из маршрутов
 */
export interface Journey {
  id: string;
  title: string;
  description?: string;
  startDate: number;
  endDate?: number;
  routeIds: string[]; // ID маршрутов в порядке следования
  createdAt: number;
  updatedAt: number;
}

/**
 * Категория/Пространство - может содержать точки, маршруты и путешествия
 */
export interface Category {
  id: string;
  title: string;
  description?: string;
  color?: string; // Цвет для визуализации на карте
  pointIds: string[];
  routeIds: string[];
  journeyIds: string[];
  createdAt: number;
  updatedAt: number;
}

/**
 * Главное хранилище всех данных приложения
 */
export interface AppData {
  points: Record<string, KeyPoint>;
  routes: Record<string, Route>;
  journeys: Record<string, Journey>;
  categories: Record<string, Category>;
  lastUpdated: number;
}


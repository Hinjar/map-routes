import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppData, KeyPoint, Route, Journey, Category} from '../types/models';

const STORAGE_KEY = '@travelling_app_data';

/**
 * Начальное состояние данных приложения
 */
const initialAppData: AppData = {
  points: {},
  routes: {},
  journeys: {},
  categories: {},
  lastUpdated: Date.now(),
};

/**
 * Загрузить все данные из локального хранилища
 */
export const loadAppData = async (): Promise<AppData> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return initialAppData;
  } catch (error) {
    console.error('Error loading app data:', error);
    return initialAppData;
  }
};

/**
 * Сохранить все данные в локальное хранилище
 */
export const saveAppData = async (data: AppData): Promise<void> => {
  try {
    data.lastUpdated = Date.now();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving app data:', error);
    throw error;
  }
};

/**
 * Добавить или обновить ключевую точку
 */
export const savePoint = async (point: KeyPoint): Promise<void> => {
  const data = await loadAppData();
  data.points[point.id] = point;
  await saveAppData(data);
};

/**
 * Удалить ключевую точку
 */
export const deletePoint = async (pointId: string): Promise<void> => {
  const data = await loadAppData();
  delete data.points[pointId];
  
  // Удалить точку из всех маршрутов
  Object.values(data.routes).forEach(route => {
    route.pointIds = route.pointIds.filter(id => id !== pointId);
    route.connections = route.connections.filter(
      conn => conn.fromPointId !== pointId && conn.toPointId !== pointId
    );
  });
  
  // Удалить точку из всех категорий
  Object.values(data.categories).forEach(category => {
    category.pointIds = category.pointIds.filter(id => id !== pointId);
  });
  
  await saveAppData(data);
};

/**
 * Добавить или обновить маршрут
 */
export const saveRoute = async (route: Route): Promise<void> => {
  const data = await loadAppData();
  data.routes[route.id] = route;
  await saveAppData(data);
};

/**
 * Удалить маршрут
 */
export const deleteRoute = async (routeId: string): Promise<void> => {
  const data = await loadAppData();
  delete data.routes[routeId];
  
  // Удалить маршрут из всех путешествий
  Object.values(data.journeys).forEach(journey => {
    journey.routeIds = journey.routeIds.filter(id => id !== routeId);
  });
  
  // Удалить маршрут из всех категорий
  Object.values(data.categories).forEach(category => {
    category.routeIds = category.routeIds.filter(id => id !== routeId);
  });
  
  await saveAppData(data);
};

/**
 * Добавить или обновить путешествие
 */
export const saveJourney = async (journey: Journey): Promise<void> => {
  const data = await loadAppData();
  data.journeys[journey.id] = journey;
  await saveAppData(data);
};

/**
 * Удалить путешествие
 */
export const deleteJourney = async (journeyId: string): Promise<void> => {
  const data = await loadAppData();
  delete data.journeys[journeyId];
  
  // Удалить путешествие из всех категорий
  Object.values(data.categories).forEach(category => {
    category.journeyIds = category.journeyIds.filter(id => id !== journeyId);
  });
  
  await saveAppData(data);
};

/**
 * Добавить или обновить категорию
 */
export const saveCategory = async (category: Category): Promise<void> => {
  const data = await loadAppData();
  data.categories[category.id] = category;
  await saveAppData(data);
};

/**
 * Удалить категорию
 */
export const deleteCategory = async (categoryId: string): Promise<void> => {
  const data = await loadAppData();
  delete data.categories[categoryId];
  await saveAppData(data);
};

/**
 * Получить последние N маршрутов
 */
export const getRecentRoutes = async (limit: number = 10): Promise<Route[]> => {
  const data = await loadAppData();
  const routes = Object.values(data.routes);
  
  return routes
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, limit);
};

/**
 * Очистить все данные (для отладки)
 */
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};



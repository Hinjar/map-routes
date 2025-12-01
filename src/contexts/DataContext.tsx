import React, {createContext, useContext, useState, useEffect, ReactNode} from 'react';
import {AppData, KeyPoint, Route, Journey, Category} from '../types/models';
import * as storage from '../utils/storage';

interface DataContextType {
  data: AppData;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  
  // Методы для работы с данными
  addPoint: (point: KeyPoint) => Promise<void>;
  updatePoint: (point: KeyPoint) => Promise<void>;
  removePoint: (pointId: string) => Promise<void>;
  
  addRoute: (route: Route) => Promise<void>;
  updateRoute: (route: Route) => Promise<void>;
  removeRoute: (routeId: string) => Promise<void>;
  
  addJourney: (journey: Journey) => Promise<void>;
  updateJourney: (journey: Journey) => Promise<void>;
  removeJourney: (journeyId: string) => Promise<void>;
  
  addCategory: (category: Category) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  removeCategory: (categoryId: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{children: ReactNode}> = ({children}) => {
  const [data, setData] = useState<AppData>({
    points: {},
    routes: {},
    journeys: {},
    categories: {},
    lastUpdated: Date.now(),
  });
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const loadedData = await storage.loadAppData();
      setData(loadedData);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Ключевые точки
  const addPoint = async (point: KeyPoint) => {
    await storage.savePoint(point);
    await refreshData();
  };

  const updatePoint = async (point: KeyPoint) => {
    await storage.savePoint(point);
    await refreshData();
  };

  const removePoint = async (pointId: string) => {
    await storage.deletePoint(pointId);
    await refreshData();
  };

  // Маршруты
  const addRoute = async (route: Route) => {
    await storage.saveRoute(route);
    await refreshData();
  };

  const updateRoute = async (route: Route) => {
    await storage.saveRoute(route);
    await refreshData();
  };

  const removeRoute = async (routeId: string) => {
    await storage.deleteRoute(routeId);
    await refreshData();
  };

  // Путешествия
  const addJourney = async (journey: Journey) => {
    await storage.saveJourney(journey);
    await refreshData();
  };

  const updateJourney = async (journey: Journey) => {
    await storage.saveJourney(journey);
    await refreshData();
  };

  const removeJourney = async (journeyId: string) => {
    await storage.deleteJourney(journeyId);
    await refreshData();
  };

  // Категории
  const addCategory = async (category: Category) => {
    await storage.saveCategory(category);
    await refreshData();
  };

  const updateCategory = async (category: Category) => {
    await storage.saveCategory(category);
    await refreshData();
  };

  const removeCategory = async (categoryId: string) => {
    await storage.deleteCategory(categoryId);
    await refreshData();
  };

  const value: DataContextType = {
    data,
    isLoading,
    refreshData,
    addPoint,
    updatePoint,
    removePoint,
    addRoute,
    updateRoute,
    removeRoute,
    addJourney,
    updateJourney,
    removeJourney,
    addCategory,
    updateCategory,
    removeCategory,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};



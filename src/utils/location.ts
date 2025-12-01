import Geolocation from '@react-native-community/geolocation';
import {Platform, PermissionsAndroid, Alert} from 'react-native';
import {TrackPoint} from '../types/models';

/**
 * Запросить разрешение на использование геолокации
 */
export const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    // На iOS разрешения запрашиваются автоматически
    return true;
  }

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Разрешение на геолокацию',
        message: 'Приложению нужен доступ к вашему местоположению для записи маршрутов',
        buttonNeutral: 'Спросить позже',
        buttonNegative: 'Отмена',
        buttonPositive: 'OK',
      },
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn('Location permission error:', err);
    return false;
  }
};

/**
 * Получить текущее местоположение
 */
export const getCurrentPosition = (): Promise<TrackPoint> => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        const trackPoint: TrackPoint = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timestamp: position.timestamp,
          altitude: position.coords.altitude || undefined,
          speed: position.coords.speed || undefined,
          accuracy: position.coords.accuracy,
        };
        resolve(trackPoint);
      },
      error => {
        console.error('Get current position error:', error);
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      },
    );
  });
};

/**
 * Начать отслеживание местоположения
 */
export const startLocationTracking = (
  onLocationUpdate: (trackPoint: TrackPoint) => void,
  onError?: (error: any) => void,
): number => {
  const watchId = Geolocation.watchPosition(
    position => {
      const trackPoint: TrackPoint = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        timestamp: position.timestamp,
        altitude: position.coords.altitude || undefined,
        speed: position.coords.speed || undefined,
        accuracy: position.coords.accuracy,
      };
      onLocationUpdate(trackPoint);
    },
    error => {
      console.error('Location tracking error:', error);
      if (onError) {
        onError(error);
      }
    },
    {
      enableHighAccuracy: true,
      distanceFilter: 10, // Минимальное расстояние в метрах для обновления
      interval: 5000, // Обновление каждые 5 секунд (Android)
      fastestInterval: 2000, // Минимальный интервал (Android)
    },
  );

  return watchId;
};

/**
 * Остановить отслеживание местоположения
 */
export const stopLocationTracking = (watchId: number): void => {
  Geolocation.clearWatch(watchId);
};

/**
 * Вычислить расстояние между двумя точками (формула гаверсинуса)
 * Возвращает расстояние в метрах
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371e3; // Радиус Земли в метрах
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Вычислить общую дистанцию маршрута
 */
export const calculateTotalDistance = (trackPoints: TrackPoint[]): number => {
  if (trackPoints.length < 2) {
    return 0;
  }

  let totalDistance = 0;
  for (let i = 1; i < trackPoints.length; i++) {
    const prev = trackPoints[i - 1];
    const curr = trackPoints[i];
    totalDistance += calculateDistance(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude,
    );
  }

  return totalDistance;
};

/**
 * Форматировать расстояние для отображения
 */
export const formatDistance = (meters: number | undefined | null): string => {
  if (!meters || meters === 0) {
    return '0 м';
  }
  if (meters < 1000) {
    return `${Math.round(meters)} м`;
  }
  return `${(meters / 1000).toFixed(2)} км`;
};

/**
 * Форматировать длительность для отображения
 */
export const formatDuration = (milliseconds: number | undefined | null): string => {
  if (!milliseconds || milliseconds === 0) {
    return '0с';
  }
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}ч ${minutes % 60}м`;
  }
  if (minutes > 0) {
    return `${minutes}м ${seconds % 60}с`;
  }
  return `${seconds}с`;
};


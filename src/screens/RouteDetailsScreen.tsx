import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import MapView, {Marker, Polyline} from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useData} from '../contexts/DataContext';
import {Route as RouteModel, KeyPoint, TransportType, TrackPoint} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import {
  requestLocationPermission,
  startLocationTracking,
  stopLocationTracking,
  calculateTotalDistance,
  formatDistance,
  formatDuration,
  getCurrentPosition,
} from '../utils/location';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList, 'RouteDetails'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'RouteDetails'>;

const RouteDetailsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {t} = useTranslation();
  const {data, updateRoute, removeRoute} = useData();
  const {routeId} = route.params;

  const routeData = data.routes[routeId];
  const [isRecording, setIsRecording] = useState(routeData?.isRecording || false);
  const [trackPoints, setTrackPoints] = useState<TrackPoint[]>(routeData?.trackPoints || []);
  const watchIdRef = useRef<number | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    // Если маршрут был в процессе записи, продолжаем
    if (routeData?.isRecording) {
      continueRecording();
    }

    return () => {
      // Останавливаем запись при выходе с экрана
      if (watchIdRef.current !== null) {
        stopLocationTracking(watchIdRef.current);
      }
    };
  }, []);

  const continueRecording = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert(t('errors.error'), t('errors.locationPermissionDenied'));
      return;
    }

    watchIdRef.current = startLocationTracking(
      (trackPoint: TrackPoint) => {
        setTrackPoints(prev => [...prev, trackPoint]);
      },
      error => {
        Alert.alert(t('errors.error'), t('errors.locationError'));
      },
    );
  };

  const handleStartRecording = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert(t('errors.error'), t('errors.locationPermissionDenied'));
      return;
    }

    try {
      // Получаем текущую позицию для начальной точки
      const currentPosition = await getCurrentPosition();
      
      setIsRecording(true);
      setTrackPoints([currentPosition]);

      // Обновляем маршрут
      const updatedRoute: RouteModel = {
        ...routeData,
        isRecording: true,
        recordingStartTime: Date.now(),
        trackPoints: [currentPosition],
      };
      await updateRoute(updatedRoute);

      // Начинаем отслеживание
      watchIdRef.current = startLocationTracking(
        (trackPoint: TrackPoint) => {
          setTrackPoints(prev => [...prev, trackPoint]);
        },
        error => {
          Alert.alert(t('errors.error'), t('errors.locationError'));
        },
      );
    } catch (error) {
      Alert.alert(t('errors.error'), t('errors.locationError'));
    }
  };

  const handleStopRecording = async () => {
    if (watchIdRef.current !== null) {
      stopLocationTracking(watchIdRef.current);
      watchIdRef.current = null;
    }

    setIsRecording(false);

    const distance = calculateTotalDistance(trackPoints);
    const duration = routeData.recordingStartTime
      ? Date.now() - routeData.recordingStartTime
      : 0;

    const updatedRoute: RouteModel = {
      ...routeData,
      isRecording: false,
      trackPoints,
      distance,
      duration,
      recordingStartTime: undefined,
    };

    try {
      await updateRoute(updatedRoute);
    } catch (error) {
      console.error('Error stopping recording:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить маршрут');
    }
  };

  const handleAddPointDuringRecording = async () => {
    try {
      const currentPosition = await getCurrentPosition();
      
      // Переходим на экран создания точки с текущими координатами
      navigation.navigate('CreatePoint', {
        routeId: routeData.id,
      });
    } catch (error) {
      Alert.alert(t('errors.error'), t('errors.locationError'));
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Удалить маршрут?',
      'Это действие нельзя отменить',
      [
        {text: 'Отмена', style: 'cancel'},
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await removeRoute(routeId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  if (!routeData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Маршрут не найден</Text>
      </SafeAreaView>
    );
  }

  const points = routeData.pointIds
    .map(id => data.points[id])
    .filter(point => point !== undefined);

  const getMapRegion = () => {
    const allCoords = [
      ...points.map(p => p.coordinates),
      ...trackPoints.map(tp => ({latitude: tp.latitude, longitude: tp.longitude})),
    ];

    if (allCoords.length === 0) {
      return {
        latitude: 55.7558,
        longitude: 37.6173,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }

    const lats = allCoords.map(c => c.latitude);
    const lngs = allCoords.map(c => c.longitude);

    return {
      latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
      longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
      latitudeDelta: Math.max((Math.max(...lats) - Math.min(...lats)) * 1.5, 0.01),
      longitudeDelta: Math.max((Math.max(...lngs) - Math.min(...lngs)) * 1.5, 0.01),
    };
  };

  const currentDistance = calculateTotalDistance(trackPoints);
  const currentDuration = routeData.recordingStartTime
    ? Date.now() - routeData.recordingStartTime
    : routeData.duration || 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Карта */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={getMapRegion()}
            showsUserLocation={isRecording}>
            {/* GPS трек */}
            {trackPoints.length > 1 && (
              <Polyline
                coordinates={trackPoints.map(tp => ({
                  latitude: tp.latitude,
                  longitude: tp.longitude,
                }))}
                strokeColor="#4A90E2"
                strokeWidth={4}
              />
            )}

            {/* Маршрут между точками */}
            {points.length > 1 && (
              <Polyline
                coordinates={points.map(p => p.coordinates)}
                strokeColor="#FF6B6B"
                strokeWidth={3}
                lineDashPattern={[10, 5]}
              />
            )}

            {/* Ключевые точки */}
            {points.map((point, index) => (
              <Marker
                key={point.id}
                coordinate={point.coordinates}
                title={point.title}
                description={point.address}
                onPress={() => navigation.navigate('PointDetails', {pointId: point.id})}>
                <View style={styles.markerContainer}>
                  <Icon name="place" size={40} color="#FF6B6B" />
                  <Text style={styles.markerNumber}>{index + 1}</Text>
                </View>
              </Marker>
            ))}
          </MapView>

          {/* Статус записи */}
          {isRecording && (
            <View style={styles.recordingBadge}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>{t('routes.recording')}</Text>
            </View>
          )}
        </View>

        {/* Информация о маршруте */}
        <View style={styles.infoContainer}>
          <Text style={styles.title}>{routeData.title}</Text>
          <Text style={styles.date}>
            {new Date(routeData.date).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>

          {routeData.description && (
            <Text style={styles.description}>{routeData.description}</Text>
          )}

          {/* Статистика */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Icon name="place" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{points.length}</Text>
              <Text style={styles.statLabel}>точек</Text>
            </View>
            {(currentDistance > 0 || routeData.distance) && (
              <View style={styles.statItem}>
                <Icon name="straighten" size={24} color="#007AFF" />
                <Text style={styles.statValue}>
                  {formatDistance(currentDistance || routeData.distance || 0)}
                </Text>
                <Text style={styles.statLabel}>расстояние</Text>
              </View>
            )}
            {(currentDuration > 0 || routeData.duration) && (
              <View style={styles.statItem}>
                <Icon name="schedule" size={24} color="#007AFF" />
                <Text style={styles.statValue}>{formatDuration(currentDuration)}</Text>
                <Text style={styles.statLabel}>время</Text>
              </View>
            )}
          </View>

          {/* Кнопки управления записью */}
          <View style={styles.recordingControls}>
            {!isRecording ? (
              <TouchableOpacity
                style={styles.startRecordingButton}
                onPress={handleStartRecording}>
                <Icon name="play-circle-filled" size={24} color="#fff" />
                <Text style={styles.startRecordingText}>
                  {t('routes.startRecording')}
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.addPointButton}
                  onPress={handleAddPointDuringRecording}>
                  <Icon name="add-location" size={24} color="#fff" />
                  <Text style={styles.addPointText}>Добавить точку</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stopRecordingButton}
                  onPress={handleStopRecording}>
                  <Icon name="stop-circle" size={24} color="#fff" />
                  <Text style={styles.stopRecordingText}>
                    {t('routes.stopRecording')}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Ключевые точки */}
          {points.length > 0 && (
            <View style={styles.pointsList}>
              <Text style={styles.sectionTitle}>Ключевые точки</Text>
              {points.map((point, index) => (
                <TouchableOpacity
                  key={point.id}
                  style={styles.pointItem}
                  onPress={() => navigation.navigate('PointDetails', {pointId: point.id})}>
                  <View style={styles.pointNumber}>
                    <Text style={styles.pointNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.pointInfo}>
                    <Text style={styles.pointTitle}>{point.title}</Text>
                    <Text style={styles.pointAddress}>{point.address}</Text>
                  </View>
                  <Icon name="chevron-right" size={24} color="#ccc" />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Действия */}
          {!isRecording && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('CreatePoint', {routeId: routeData.id})}>
                <Icon name="add-location" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Добавить точку</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('EditRoute', {route: routeData})}>
                <Icon name="edit" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Редактировать</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
                <Icon name="delete" size={20} color="#FF3B30" />
                <Text style={[styles.actionButtonText, styles.deleteText]}>
                  Удалить
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    height: 300,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  markerNumber: {
    position: 'absolute',
    top: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 10,
    fontWeight: 'bold',
  },
  recordingBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  recordingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  infoContainer: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  date: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  recordingControls: {
    marginBottom: 16,
  },
  startRecordingButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  startRecordingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  addPointButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  addPointText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  stopRecordingButton: {
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  stopRecordingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  pointsList: {
    marginBottom: 16,
  },
  pointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  pointNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pointNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pointInfo: {
    flex: 1,
  },
  pointTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  pointAddress: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  deleteText: {
    color: '#FF3B30',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 32,
  },
});

export default RouteDetailsScreen;


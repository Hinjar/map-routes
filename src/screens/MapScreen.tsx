import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
} from 'react-native';
import MapView, {Marker, Polyline} from 'react-native-maps';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useData} from '../contexts/DataContext';
import {Route, KeyPoint} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import * as storage from '../utils/storage';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const MapScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const {data, isLoading} = useData();
  const [recentRoutes, setRecentRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);

  useEffect(() => {
    loadRecentRoutes();
  }, [data]);

  const loadRecentRoutes = async () => {
    const routes = await storage.getRecentRoutes(10);
    setRecentRoutes(routes);
  };

  const getPointsForRoute = (route: Route): KeyPoint[] => {
    return route.pointIds
      .map(id => data.points[id])
      .filter(point => point !== undefined);
  };

  const getAllRecentPoints = (): KeyPoint[] => {
    const allPoints: KeyPoint[] = [];
    recentRoutes.forEach(route => {
      const points = getPointsForRoute(route);
      allPoints.push(...points);
    });
    return allPoints;
  };

  const getInitialRegion = () => {
    const allPoints = getAllRecentPoints();
    
    if (allPoints.length === 0) {
      // Москва по умолчанию
      return {
        latitude: 55.7558,
        longitude: 37.6173,
        latitudeDelta: 10,
        longitudeDelta: 10,
      };
    }

    // Вычисляем центр и границы
    const lats = allPoints.map(p => p.coordinates.latitude);
    const lngs = allPoints.map(p => p.coordinates.longitude);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.5),
      longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.5),
    };
  };

  const getMainPhoto = (point: KeyPoint) => {
    return point.photos.find(p => p.isMain) || point.photos[0];
  };

  const renderRouteOnMap = (route: Route) => {
    const points = getPointsForRoute(route);
    if (points.length === 0) return null;

    const coordinates = points.map(p => p.coordinates);
    const isSelected = selectedRoute?.id === route.id;

    return (
      <React.Fragment key={route.id}>
        {/* Линия маршрута */}
        <Polyline
          coordinates={coordinates}
          strokeColor={isSelected ? '#007AFF' : '#FF6B6B'}
          strokeWidth={isSelected ? 4 : 2}
          lineDashPattern={[1]}
        />
        
        {/* Маркеры точек */}
        {points.map((point, index) => {
          const mainPhoto = getMainPhoto(point);
          
          return (
            <Marker
              key={point.id}
              coordinate={point.coordinates}
              title={point.title}
              description={point.address}
              onPress={() => {
                setSelectedRoute(route);
                navigation.navigate('PointDetails', {pointId: point.id});
              }}>
              {mainPhoto ? (
                <View style={styles.customMarker}>
                  <View style={styles.markerImageContainer}>
                    <Icon name="location-on" size={40} color="#FF6B6B" />
                  </View>
                  <Text style={styles.markerText}>{index + 1}</Text>
                </View>
              ) : (
                <View style={styles.defaultMarker}>
                  <Text style={styles.markerNumber}>{index + 1}</Text>
                </View>
              )}
            </Marker>
          );
        })}
      </React.Fragment>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={getInitialRegion()}
        showsUserLocation
        showsMyLocationButton>
        {recentRoutes.map(route => renderRouteOnMap(route))}
      </MapView>

      {/* Кнопка создания нового маршрута */}
      <TouchableOpacity
        style={styles.fabRoute}
        onPress={() => navigation.navigate('CreateRoute', {})}>
        <Icon name="add-location" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Кнопка создания новой точки */}
      <TouchableOpacity
        style={styles.fabPoint}
        onPress={() => navigation.navigate('CreatePoint', {})}>
        <Icon name="place" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Информация о выбранном маршруте */}
      {selectedRoute && (
        <View style={styles.routeInfo}>
          <TouchableOpacity
            style={styles.routeInfoContent}
            onPress={() =>
              navigation.navigate('RouteDetails', {routeId: selectedRoute.id})
            }>
            <Text style={styles.routeInfoTitle}>{selectedRoute.title}</Text>
            <Text style={styles.routeInfoSubtitle}>
              {new Date(selectedRoute.date).toLocaleDateString('ru-RU')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedRoute(null)}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  fabRoute: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabPoint: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  customMarker: {
    alignItems: 'center',
  },
  markerImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  markerText: {
    backgroundColor: '#fff',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: -10,
  },
  defaultMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  markerNumber: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  routeInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  routeInfoContent: {
    flex: 1,
  },
  routeInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  routeInfoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  closeButton: {
    padding: 8,
  },
});

export default MapScreen;


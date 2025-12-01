import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import MapView, {Marker} from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useData} from '../contexts/DataContext';
import {RootStackParamList} from '../navigation/AppNavigator';

type NavigationProp = StackNavigationProp<RootStackParamList, 'PointDetails'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'PointDetails'>;

const {width} = Dimensions.get('window');

const PointDetailsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {data, removePoint} = useData();
  const {pointId} = route.params;

  const point = data.points[pointId];

  const handleDelete = () => {
    Alert.alert(
      'Удалить точку?',
      'Это действие нельзя отменить',
      [
        {text: 'Отмена', style: 'cancel'},
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await removePoint(pointId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  if (!point) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Точка не найдена</Text>
      </SafeAreaView>
    );
  }

  const mainPhoto = point.photos.find(p => p.isMain) || point.photos[0];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Фотографии */}
        {point.photos.length > 0 && (
          <View style={styles.photosContainer}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {point.photos.map(photo => (
                <Image
                  key={photo.id}
                  source={{uri: photo.uri}}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
            {point.photos.length > 1 && (
              <View style={styles.photoIndicator}>
                <Text style={styles.photoIndicatorText}>
                  1 / {point.photos.length}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Карта */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              ...point.coordinates,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            scrollEnabled={false}
            zoomEnabled={false}>
            <Marker coordinate={point.coordinates} title={point.title}>
              <Icon name="place" size={40} color="#FF6B6B" />
            </Marker>
          </MapView>
        </View>

        {/* Информация */}
        <View style={styles.infoContainer}>
          <Text style={styles.title}>{point.title}</Text>
          
          <View style={styles.infoRow}>
            <Icon name="location-on" size={20} color="#666" />
            <Text style={styles.address}>{point.address}</Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="my-location" size={20} color="#666" />
            <Text style={styles.coordinates}>
              {point.coordinates.latitude.toFixed(6)}, {point.coordinates.longitude.toFixed(6)}
            </Text>
          </View>

          {point.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.sectionTitle}>Описание</Text>
              <Text style={styles.description}>{point.description}</Text>
            </View>
          )}

          <View style={styles.metaInfo}>
            <Text style={styles.metaText}>
              Создано: {new Date(point.createdAt).toLocaleDateString('ru-RU')}
            </Text>
            {point.photos.length > 0 && (
              <Text style={styles.metaText}>
                Фотографий: {point.photos.length}
              </Text>
            )}
          </View>

          {/* Действия */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('EditPoint', {point})}>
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
  photosContainer: {
    height: 300,
    position: 'relative',
  },
  photo: {
    width: width,
    height: 300,
  },
  photoIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  photoIndicatorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  mapContainer: {
    height: 200,
  },
  map: {
    flex: 1,
  },
  infoContainer: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  address: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  coordinates: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  descriptionContainer: {
    marginTop: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  metaInfo: {
    marginTop: 16,
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  metaText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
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

export default PointDetailsScreen;


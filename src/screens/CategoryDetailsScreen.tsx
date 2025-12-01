import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useData} from '../contexts/DataContext';
import {RootStackParamList} from '../navigation/AppNavigator';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CategoryDetails'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'CategoryDetails'>;

const CategoryDetailsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {t} = useTranslation();
  const {data, removeCategory} = useData();
  const {categoryId} = route.params;

  const category = data.categories[categoryId];

  const handleDelete = () => {
    Alert.alert(
      'Удалить категорию?',
      'Это действие нельзя отменить. Точки, маршруты и путешествия не будут удалены.',
      [
        {text: 'Отмена', style: 'cancel'},
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await removeCategory(categoryId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  if (!category) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Категория не найдена</Text>
      </SafeAreaView>
    );
  }

  const points = category.pointIds
    .map(id => data.points[id])
    .filter(p => p !== undefined);
  const routes = category.routeIds
    .map(id => data.routes[id])
    .filter(r => r !== undefined);
  const journeys = category.journeyIds
    .map(id => data.journeys[id])
    .filter(j => j !== undefined);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View
          style={[
            styles.header,
            {backgroundColor: category.color || '#E3F2FD'},
          ]}>
          <Icon name="folder" size={60} color="#007AFF" />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.title}>{category.title}</Text>

          {category.description && (
            <Text style={styles.description}>{category.description}</Text>
          )}

          {/* Статистика */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Icon name="place" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{points.length}</Text>
              <Text style={styles.statLabel}>точек</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="route" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{routes.length}</Text>
              <Text style={styles.statLabel}>маршрутов</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="explore" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{journeys.length}</Text>
              <Text style={styles.statLabel}>путешествий</Text>
            </View>
          </View>

          {/* Быстрые действия */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() =>
                navigation.navigate('CreatePoint', {categoryId: category.id})
              }>
              <Icon name="add-location" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Добавить точку</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() =>
                navigation.navigate('CreateRoute', {categoryId: category.id})
              }>
              <Icon name="add-road" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Создать маршрут</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() =>
                navigation.navigate('CreateJourney', {categoryId: category.id})
              }>
              <Icon name="explore" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Создать путешествие</Text>
            </TouchableOpacity>
          </View>

          {/* Точки */}
          {points.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Точки ({points.length})</Text>
              {points.slice(0, 5).map(point => (
                <TouchableOpacity
                  key={point.id}
                  style={styles.listItem}
                  onPress={() =>
                    navigation.navigate('PointDetails', {pointId: point.id})
                  }>
                  <Icon name="place" size={20} color="#666" />
                  <Text style={styles.listItemText}>{point.title}</Text>
                  <Icon name="chevron-right" size={20} color="#ccc" />
                </TouchableOpacity>
              ))}
              {points.length > 5 && (
                <Text style={styles.moreText}>и еще {points.length - 5}...</Text>
              )}
            </View>
          )}

          {/* Маршруты */}
          {routes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Маршруты ({routes.length})</Text>
              {routes.slice(0, 5).map(route => (
                <TouchableOpacity
                  key={route.id}
                  style={styles.listItem}
                  onPress={() =>
                    navigation.navigate('RouteDetails', {routeId: route.id})
                  }>
                  <Icon name="route" size={20} color="#666" />
                  <Text style={styles.listItemText}>{route.title}</Text>
                  <Icon name="chevron-right" size={20} color="#ccc" />
                </TouchableOpacity>
              ))}
              {routes.length > 5 && (
                <Text style={styles.moreText}>и еще {routes.length - 5}...</Text>
              )}
            </View>
          )}

          {/* Путешествия */}
          {journeys.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Путешествия ({journeys.length})
              </Text>
              {journeys.slice(0, 5).map(journey => (
                <TouchableOpacity
                  key={journey.id}
                  style={styles.listItem}
                  onPress={() =>
                    navigation.navigate('JourneyDetails', {journeyId: journey.id})
                  }>
                  <Icon name="explore" size={20} color="#666" />
                  <Text style={styles.listItemText}>{journey.title}</Text>
                  <Icon name="chevron-right" size={20} color="#ccc" />
                </TouchableOpacity>
              ))}
              {journeys.length > 5 && (
                <Text style={styles.moreText}>
                  и еще {journeys.length - 5}...
                </Text>
              )}
            </View>
          )}

          {/* Действия */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('EditCategory', {category})}>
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
  header: {
    alignItems: 'center',
    padding: 32,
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
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 16,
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
  quickActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  quickActionText: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  moreText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  actions: {
    gap: 12,
    marginTop: 16,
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

export default CategoryDetailsScreen;



import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useData} from '../contexts/DataContext';
import {Route} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const RoutesListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const {data} = useData();

  const routes = Object.values(data.routes).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const renderRouteItem = ({item}: {item: Route}) => {
    const pointsCount = item.pointIds.length;
    const dateStr = new Date(item.date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return (
      <TouchableOpacity
        style={styles.routeCard}
        onPress={() => navigation.navigate('RouteDetails', {routeId: item.id})}>
        <View style={styles.routeIconContainer}>
          <Icon name="route" size={32} color="#007AFF" />
        </View>
        <View style={styles.routeInfo}>
          <Text style={styles.routeTitle}>{item.title}</Text>
          <Text style={styles.routeDate}>{dateStr}</Text>
          <Text style={styles.routePoints}>
            {pointsCount} {pointsCount === 1 ? 'точка' : pointsCount < 5 ? 'точки' : 'точек'}
          </Text>
          {item.description && (
            <Text style={styles.routeDescription} numberOfLines={2}>
              {item.description}
            </Text>
          )}
        </View>
        <Icon name="chevron-right" size={24} color="#ccc" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мои маршруты</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateRoute', {})}>
          <Icon name="add" size={28} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {routes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="route" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Нет маршрутов</Text>
          <Text style={styles.emptySubtext}>
            Создайте свой первый маршрут
          </Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateRoute', {})}>
            <Text style={styles.createButtonText}>Создать маршрут</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={routes}
          renderItem={renderRouteItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    padding: 8,
  },
  listContainer: {
    padding: 16,
  },
  routeCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  routeInfo: {
    flex: 1,
  },
  routeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  routeDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  routePoints: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  routeDescription: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 8,
  },
  createButton: {
    marginTop: 24,
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RoutesListScreen;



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

type NavigationProp = StackNavigationProp<RootStackParamList, 'JourneyDetails'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'JourneyDetails'>;

const JourneyDetailsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {t} = useTranslation();
  const {data, removeJourney} = useData();
  const {journeyId} = route.params;

  const journey = data.journeys[journeyId];

  const handleDelete = () => {
    Alert.alert(
      'Удалить путешествие?',
      'Это действие нельзя отменить',
      [
        {text: 'Отмена', style: 'cancel'},
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await removeJourney(journeyId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  if (!journey) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Путешествие не найдено</Text>
      </SafeAreaView>
    );
  }

  const routes = journey.routeIds
    .map(id => data.routes[id])
    .filter(r => r !== undefined);

  const totalPoints = routes.reduce((sum, r) => sum + r.pointIds.length, 0);
  const totalDistance = routes.reduce((sum, r) => sum + (r.distance || 0), 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Icon name="explore" size={60} color="#FF6B6B" />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.title}>{journey.title}</Text>
          
          <View style={styles.dateRange}>
            <Icon name="event" size={20} color="#666" />
            <Text style={styles.dateText}>
              {new Date(journey.startDate).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
              {journey.endDate &&
                ` - ${new Date(journey.endDate).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}`}
            </Text>
          </View>

          {journey.description && (
            <Text style={styles.description}>{journey.description}</Text>
          )}

          {/* Статистика */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Icon name="route" size={24} color="#FF6B6B" />
              <Text style={styles.statValue}>{routes.length}</Text>
              <Text style={styles.statLabel}>маршрутов</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="place" size={24} color="#FF6B6B" />
              <Text style={styles.statValue}>{totalPoints}</Text>
              <Text style={styles.statLabel}>точек</Text>
            </View>
            {totalDistance > 0 && (
              <View style={styles.statItem}>
                <Icon name="straighten" size={24} color="#FF6B6B" />
                <Text style={styles.statValue}>
                  {(totalDistance / 1000).toFixed(1)} км
                </Text>
                <Text style={styles.statLabel}>расстояние</Text>
              </View>
            )}
          </View>

          {/* Маршруты */}
          {routes.length > 0 && (
            <View style={styles.routesList}>
              <Text style={styles.sectionTitle}>Маршруты</Text>
              {routes.map((r, index) => (
                <TouchableOpacity
                  key={r.id}
                  style={styles.routeItem}
                  onPress={() => navigation.navigate('RouteDetails', {routeId: r.id})}>
                  <View style={styles.routeNumber}>
                    <Text style={styles.routeNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.routeInfo}>
                    <Text style={styles.routeTitle}>{r.title}</Text>
                    <Text style={styles.routeDate}>
                      {new Date(r.date).toLocaleDateString('ru-RU')}
                    </Text>
                    <Text style={styles.routePoints}>
                      {r.pointIds.length} точек
                    </Text>
                  </View>
                  <Icon name="chevron-right" size={24} color="#ccc" />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Действия */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('EditJourney', {journey})}>
              <Icon name="edit" size={20} color="#FF6B6B" />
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
    backgroundColor: '#FFE5E5',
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
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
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
  routesList: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  routeNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  routeNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  routeInfo: {
    flex: 1,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  routeDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  routePoints: {
    fontSize: 14,
    color: '#FF6B6B',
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
    color: '#FF6B6B',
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

export default JourneyDetailsScreen;



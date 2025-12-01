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
import {Journey} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const JourneysListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const {data} = useData();
  const {t} = useTranslation();

  const journeys = Object.values(data.journeys).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const renderJourneyItem = ({item}: {item: Journey}) => {
    const routesCount = item.routeIds.length;
    const startDateStr = new Date(item.startDate).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const endDateStr = item.endDate
      ? new Date(item.endDate).toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : null;

    return (
      <TouchableOpacity
        style={styles.journeyCard}
        onPress={() => navigation.navigate('JourneyDetails', {journeyId: item.id})}>
        <View style={styles.journeyIconContainer}>
          <Icon name="explore" size={32} color="#FF6B6B" />
        </View>
        <View style={styles.journeyInfo}>
          <Text style={styles.journeyTitle}>{item.title}</Text>
          <Text style={styles.journeyDate}>
            {startDateStr}
            {endDateStr && ` - ${endDateStr}`}
          </Text>
          <Text style={styles.journeyRoutes}>
            {routesCount} {routesCount === 1 ? 'маршрут' : routesCount < 5 ? 'маршрута' : 'маршрутов'}
          </Text>
          {item.description && (
            <Text style={styles.journeyDescription} numberOfLines={2}>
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
        <Text style={styles.headerTitle}>{t('journeys.title')}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateJourney', {})}>
          <Icon name="add" size={28} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      {journeys.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="explore" size={80} color="#ccc" />
          <Text style={styles.emptyText}>{t('journeys.empty')}</Text>
          <Text style={styles.emptySubtext}>{t('journeys.emptySubtext')}</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateJourney', {})}>
            <Text style={styles.createButtonText}>{t('journeys.create')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={journeys}
          renderItem={renderJourneyItem}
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
  journeyCard: {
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
  journeyIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  journeyInfo: {
    flex: 1,
  },
  journeyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  journeyDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  journeyRoutes: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  journeyDescription: {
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
    backgroundColor: '#FF6B6B',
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

export default JourneysListScreen;



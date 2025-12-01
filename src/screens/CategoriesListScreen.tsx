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
import {Category} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const CategoriesListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const {data} = useData();
  const {t} = useTranslation();

  const categories = Object.values(data.categories).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const renderCategoryItem = ({item}: {item: Category}) => {
    const totalItems =
      item.pointIds.length + item.routeIds.length + item.journeyIds.length;

    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => navigation.navigate('CategoryDetails', {categoryId: item.id})}>
        <View
          style={[
            styles.categoryIconContainer,
            {backgroundColor: item.color || '#E3F2FD'},
          ]}>
          <Icon name="folder" size={32} color="#007AFF" />
        </View>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryTitle}>{item.title}</Text>
          <Text style={styles.categoryItems}>
            {item.pointIds.length} точек · {item.routeIds.length} маршрутов ·{' '}
            {item.journeyIds.length} путешествий
          </Text>
          {item.description && (
            <Text style={styles.categoryDescription} numberOfLines={2}>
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
        <Text style={styles.headerTitle}>{t('categories.title')}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateCategory')}>
          <Icon name="add" size={28} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {categories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="folder" size={80} color="#ccc" />
          <Text style={styles.emptyText}>{t('categories.empty')}</Text>
          <Text style={styles.emptySubtext}>{t('categories.emptySubtext')}</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateCategory')}>
            <Text style={styles.createButtonText}>{t('categories.create')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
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
  categoryCard: {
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
  categoryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  categoryItems: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  categoryDescription: {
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

export default CategoriesListScreen;



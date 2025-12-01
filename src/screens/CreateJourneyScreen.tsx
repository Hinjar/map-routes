import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {generateId} from '../utils/helpers';
import {useData} from '../contexts/DataContext';
import {Journey, Route} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CreateJourney'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'CreateJourney' | 'EditJourney'>;

const CreateJourneyScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {t} = useTranslation();
  const {data, addJourney, updateJourney} = useData();

  const existingJourney = route.params && 'journey' in route.params ? route.params.journey : null;

  const [title, setTitle] = useState(existingJourney?.title || '');
  const [description, setDescription] = useState(existingJourney?.description || '');
  const [startDate, setStartDate] = useState(
    existingJourney ? new Date(existingJourney.startDate) : new Date(),
  );
  const [endDate, setEndDate] = useState(
    existingJourney && existingJourney.endDate
      ? new Date(existingJourney.endDate)
      : null,
  );
  const [selectedRouteIds, setSelectedRouteIds] = useState<string[]>(
    existingJourney?.routeIds || [],
  );
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const availableRoutes = Object.values(data.routes).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const handleToggleRoute = (routeId: string) => {
    if (selectedRouteIds.includes(routeId)) {
      setSelectedRouteIds(selectedRouteIds.filter(id => id !== routeId));
    } else {
      setSelectedRouteIds([...selectedRouteIds, routeId]);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t('errors.error'), t('errors.nameRequired'));
      return;
    }

    setIsSaving(true);
    try {
      const journeyData: Journey = {
        id: existingJourney?.id || generateId(),
        title: title.trim(),
        description: description.trim() || undefined,
        startDate: startDate.getTime(),
        endDate: endDate?.getTime(),
        routeIds: selectedRouteIds,
        createdAt: existingJourney?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      if (existingJourney) {
        await updateJourney(journeyData);
      } else {
        await addJourney(journeyData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert(t('errors.error'), t('errors.saveFailed'));
      console.error('Error saving journey:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const onStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          {/* Название */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('common.name')} *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Например: Путешествие по Европе"
              placeholderTextColor="#999"
            />
          </View>

          {/* Дата начала */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('common.startDate')}</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartDatePicker(true)}>
              <Icon name="event" size={24} color="#666" />
              <Text style={styles.dateText}>
                {startDate.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </TouchableOpacity>
            {showStartDatePicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="default"
                onChange={onStartDateChange}
              />
            )}
          </View>

          {/* Дата окончания */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('common.endDate')}</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndDatePicker(true)}>
              <Icon name="event" size={24} color="#666" />
              <Text style={styles.dateText}>
                {endDate
                  ? endDate.toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Не указана'}
              </Text>
            </TouchableOpacity>
            {showEndDatePicker && (
              <DateTimePicker
                value={endDate || new Date()}
                mode="date"
                display="default"
                onChange={onEndDateChange}
              />
            )}
          </View>

          {/* Описание */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('common.description')}</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Добавьте описание путешествия"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Выбор маршрутов */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Маршруты ({selectedRouteIds.length} выбрано)
            </Text>
            {availableRoutes.length === 0 ? (
              <View style={styles.emptyRoutes}>
                <Text style={styles.emptyRoutesText}>
                  Сначала создайте маршруты
                </Text>
              </View>
            ) : (
              availableRoutes.map(r => (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    styles.routeItem,
                    selectedRouteIds.includes(r.id) && styles.routeItemSelected,
                  ]}
                  onPress={() => handleToggleRoute(r.id)}>
                  <View style={styles.routeItemContent}>
                    <Text style={styles.routeItemTitle}>{r.title}</Text>
                    <Text style={styles.routeItemDate}>
                      {new Date(r.date).toLocaleDateString('ru-RU')}
                    </Text>
                  </View>
                  {selectedRouteIds.includes(r.id) && (
                    <Icon name="check-circle" size={24} color="#FF6B6B" />
                  )}
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Кнопка сохранения */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}>
          <Text style={styles.saveButtonText}>
            {isSaving
              ? t('common.saving')
              : existingJourney
              ? t('common.update')
              : t('common.create')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  routeItemSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  routeItemContent: {
    flex: 1,
  },
  routeItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  routeItemDate: {
    fontSize: 14,
    color: '#666',
  },
  emptyRoutes: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyRoutesText: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default CreateJourneyScreen;


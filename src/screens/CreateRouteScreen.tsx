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
import {Route as RouteModel} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CreateRoute'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'CreateRoute' | 'EditRoute'>;

const CreateRouteScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {addRoute, updateRoute} = useData();

  const existingRoute = route.params && 'route' in route.params ? route.params.route : null;
  const categoryId = route.params && 'categoryId' in route.params ? route.params.categoryId : undefined;

  const [title, setTitle] = useState(existingRoute?.title || '');
  const [description, setDescription] = useState(existingRoute?.description || '');
  const [date, setDate] = useState(
    existingRoute ? new Date(existingRoute.date) : new Date(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, укажите название маршрута');
      return;
    }

    setIsSaving(true);
    try {
      const routeData: RouteModel = {
        id: existingRoute?.id || generateId(),
        title: title.trim(),
        description: description.trim() || undefined,
        date: date.getTime(),
        pointIds: existingRoute?.pointIds || [],
        connections: existingRoute?.connections || [],
        createdAt: existingRoute?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      if (existingRoute) {
        await updateRoute(routeData);
      } else {
        await addRoute(routeData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить маршрут');
      console.error('Error saving route:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          {/* Название */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Название маршрута *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Например: Поездка в Париж"
              placeholderTextColor="#999"
            />
          </View>

          {/* Дата */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Дата</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}>
              <Icon name="event" size={24} color="#666" />
              <Text style={styles.dateText}>
                {date.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
          </View>

          {/* Описание */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Описание</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Добавьте описание маршрута"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Подсказка */}
          {!existingRoute && (
            <View style={styles.hintBox}>
              <Icon name="info" size={20} color="#007AFF" />
              <Text style={styles.hintText}>
                После создания маршрута вы сможете добавить к нему ключевые точки
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Кнопка сохранения */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}>
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Сохранение...' : existingRoute ? 'Обновить' : 'Создать'}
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
  hintBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  hintText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 12,
    flex: 1,
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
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

export default CreateRouteScreen;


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
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {generateId} from '../utils/helpers';
import {useData} from '../contexts/DataContext';
import {Category} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import {useTranslation} from 'react-i18next';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CreateCategory'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'CreateCategory' | 'EditCategory'>;

const COLORS = [
  '#E3F2FD', '#FCE4EC', '#FFF3E0', '#E8F5E9', '#F3E5F5',
  '#E0F2F1', '#FFF9C4', '#FFEBEE', '#E1F5FE', '#F1F8E9',
];

const CreateCategoryScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {t} = useTranslation();
  const {addCategory, updateCategory} = useData();

  const existingCategory = route.params && 'category' in route.params ? route.params.category : null;

  const [title, setTitle] = useState(existingCategory?.title || '');
  const [description, setDescription] = useState(existingCategory?.description || '');
  const [selectedColor, setSelectedColor] = useState(existingCategory?.color || COLORS[0]);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t('errors.error'), t('errors.nameRequired'));
      return;
    }

    setIsSaving(true);
    try {
      const categoryData: Category = {
        id: existingCategory?.id || generateId(),
        title: title.trim(),
        description: description.trim() || undefined,
        color: selectedColor,
        pointIds: existingCategory?.pointIds || [],
        routeIds: existingCategory?.routeIds || [],
        journeyIds: existingCategory?.journeyIds || [],
        createdAt: existingCategory?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      if (existingCategory) {
        await updateCategory(categoryData);
      } else {
        await addCategory(categoryData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert(t('errors.error'), t('errors.saveFailed'));
      console.error('Error saving category:', error);
    } finally {
      setIsSaving(false);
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
              placeholder="Например: Путешествия 2024"
              placeholderTextColor="#999"
            />
          </View>

          {/* Описание */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('common.description')}</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Добавьте описание категории"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Выбор цвета */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('categories.color')}</Text>
            <View style={styles.colorsContainer}>
              {COLORS.map(color => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    {backgroundColor: color},
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}>
                  {selectedColor === color && (
                    <Icon name="check" size={24} color="#333" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Подсказка */}
          {!existingCategory && (
            <View style={styles.hintBox}>
              <Icon name="info" size={20} color="#007AFF" />
              <Text style={styles.hintText}>
                Категория позволяет группировать точки, маршруты и путешествия в одном месте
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
            {isSaving
              ? t('common.saving')
              : existingCategory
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
  colorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#333',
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

export default CreateCategoryScreen;


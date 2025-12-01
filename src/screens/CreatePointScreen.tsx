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
  Image,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {launchImageLibrary} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {generateId} from '../utils/helpers';
import {useData} from '../contexts/DataContext';
import {KeyPoint, Photo, Coordinates} from '../types/models';
import {RootStackParamList} from '../navigation/AppNavigator';
import AddressAutocomplete from '../components/AddressAutocomplete';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CreatePoint'>;
type RouteParamsProp = RouteProp<RootStackParamList, 'CreatePoint' | 'EditPoint'>;

const CreatePointScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteParamsProp>();
  const {addPoint, updatePoint} = useData();

  const existingPoint = route.params && 'point' in route.params ? route.params.point : null;
  const routeId = route.params && 'routeId' in route.params ? route.params.routeId : undefined;

  const [title, setTitle] = useState(existingPoint?.title || '');
  const [description, setDescription] = useState(existingPoint?.description || '');
  const [address, setAddress] = useState(existingPoint?.address || '');
  const [coordinates, setCoordinates] = useState<Coordinates>(
    existingPoint?.coordinates || {latitude: 55.7558, longitude: 37.6173},
  );
  const [photos, setPhotos] = useState<Photo[]>(existingPoint?.photos || []);
  const [isSaving, setIsSaving] = useState(false);

  const handleAddPhoto = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 10,
      },
      response => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          Alert.alert('Ошибка', 'Не удалось загрузить фото');
          return;
        }

        if (response.assets) {
          const newPhotos: Photo[] = response.assets.map((asset, index) => ({
            id: generateId(),
            uri: asset.uri || '',
            isMain: photos.length === 0 && index === 0, // Первое фото - основное
            timestamp: Date.now(),
          }));

          setPhotos([...photos, ...newPhotos]);
        }
      },
    );
  };

  const handleSetMainPhoto = (photoId: string) => {
    setPhotos(
      photos.map(photo => ({
        ...photo,
        isMain: photo.id === photoId,
      })),
    );
  };

  const handleRemovePhoto = (photoId: string) => {
    const updatedPhotos = photos.filter(p => p.id !== photoId);
    
    // Если удалили основное фото и есть другие, сделать первое основным
    if (updatedPhotos.length > 0 && !updatedPhotos.some(p => p.isMain)) {
      updatedPhotos[0].isMain = true;
    }
    
    setPhotos(updatedPhotos);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, укажите название точки');
      return;
    }

    if (!address.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, укажите адрес');
      return;
    }

    setIsSaving(true);
    try {
      const pointData: KeyPoint = {
        id: existingPoint?.id || generateId(),
        title: title.trim(),
        description: description.trim() || undefined,
        address: address.trim(),
        coordinates,
        photos,
        createdAt: existingPoint?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      if (existingPoint) {
        await updatePoint(pointData);
      } else {
        await addPoint(pointData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить точку');
      console.error('Error saving point:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const renderPhoto = ({item}: {item: Photo}) => (
    <View style={styles.photoItem}>
      <Image source={{uri: item.uri}} style={styles.photoImage} />
      {item.isMain && (
        <View style={styles.mainPhotoBadge}>
          <Icon name="star" size={16} color="#FFD700" />
        </View>
      )}
      <View style={styles.photoActions}>
        {!item.isMain && (
          <TouchableOpacity
            style={styles.photoActionButton}
            onPress={() => handleSetMainPhoto(item.id)}>
            <Icon name="star-border" size={20} color="#fff" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.photoActionButton, styles.deleteButton]}
          onPress={() => handleRemovePhoto(item.id)}>
          <Icon name="delete" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleAddressSelect = (selectedAddress: string, coords: Coordinates) => {
    setAddress(selectedAddress);
    setCoordinates(coords);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={100}>
        <ScrollView 
          style={styles.scrollView}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled>
          <View style={styles.form}>
          {/* Название */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Название точки *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Например: Эйфелева башня"
              placeholderTextColor="#999"
            />
          </View>

          {/* Адрес с автопоиском */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Адрес *</Text>
            <AddressAutocomplete
              value={address}
              onChangeText={setAddress}
              onSelectAddress={handleAddressSelect}
              placeholder="Начните вводить адрес..."
            />
            <Text style={styles.hint}>
              Начните вводить - появятся подсказки
            </Text>
          </View>

          {/* Координаты (упрощенная версия) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Координаты</Text>
            <View style={styles.coordinatesRow}>
              <TextInput
                style={[styles.input, styles.coordinateInput]}
                value={coordinates.latitude.toString()}
                onChangeText={text =>
                  setCoordinates({...coordinates, latitude: parseFloat(text) || 0})
                }
                placeholder="Широта"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <TextInput
                style={[styles.input, styles.coordinateInput]}
                value={coordinates.longitude.toString()}
                onChangeText={text =>
                  setCoordinates({...coordinates, longitude: parseFloat(text) || 0})
                }
                placeholder="Долгота"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Описание */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Описание</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Добавьте описание"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Фотографии */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Фотографии</Text>
            {photos.length > 0 && (
              <FlatList
                data={photos}
                renderItem={renderPhoto}
                keyExtractor={item => item.id}
                horizontal
                style={styles.photosList}
                showsHorizontalScrollIndicator={false}
              />
            )}
            <TouchableOpacity style={styles.addPhotoButton} onPress={handleAddPhoto}>
              <Icon name="add-a-photo" size={24} color="#007AFF" />
              <Text style={styles.addPhotoText}>Добавить фото</Text>
            </TouchableOpacity>
            {photos.length > 0 && (
              <Text style={styles.hint}>
                Нажмите на звезду, чтобы сделать фото основным
              </Text>
            )}
          </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Кнопка сохранения */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}>
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Сохранение...' : existingPoint ? 'Обновить' : 'Создать'}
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
  keyboardView: {
    flex: 1,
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
  coordinatesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  coordinateInput: {
    flex: 1,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  photosList: {
    marginBottom: 12,
  },
  photoItem: {
    width: 120,
    height: 120,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  mainPhotoBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    padding: 4,
  },
  photoActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
  },
  photoActionButton: {
    padding: 4,
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 0, 0, 0.6)',
    borderRadius: 4,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
  },
  addPhotoText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
    fontWeight: '500',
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

export default CreatePointScreen;


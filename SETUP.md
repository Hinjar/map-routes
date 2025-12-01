# Инструкция по установке и настройке

## Шаг 1: Установка зависимостей

```bash
# Установка npm пакетов
npm install

# Для iOS - установка CocoaPods
cd ios
pod install
cd ..
```

## Шаг 2: Настройка Google Maps API

### Получение API ключа

1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/)
2. Создайте новый проект или выберите существующий
3. Включите следующие API:
   - Maps SDK for iOS
   - Maps SDK for Android
   - Places API (для автопоиска адресов)
4. Создайте API ключ в разделе "Credentials"

### Настройка для iOS

1. Откройте файл `ios/TravellingApp/AppDelegate.mm`
2. Добавьте импорт в начало файла:

```objc
#import <GoogleMaps/GoogleMaps.h>
```

3. В методе `didFinishLaunchingWithOptions` добавьте:

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [GMSServices provideAPIKey:@"ВАШ_API_КЛЮЧ_ДЛЯ_IOS"];
  
  // Остальной код...
  return YES;
}
```

4. Откройте файл `ios/TravellingApp/Info.plist` и добавьте разрешения:

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>Приложению нужен доступ к вашему местоположению для записи маршрутов</string>
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Приложению нужен доступ к вашему местоположению для записи маршрутов в фоне</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Приложению нужен доступ к фотографиям для добавления к точкам</string>
<key>NSCameraUsageDescription</key>
<string>Приложению нужен доступ к камере для создания фотографий</string>
```

### Настройка для Android

1. Откройте файл `android/app/src/main/AndroidManifest.xml`
2. Замените `YOUR_GOOGLE_MAPS_API_KEY_HERE` на ваш API ключ:

```xml
<meta-data
  android:name="com.google.android.geo.API_KEY"
  android:value="ВАШ_API_КЛЮЧ_ДЛЯ_ANDROID"/>
```

## Шаг 3: Настройка разрешений для Android

Разрешения уже добавлены в `AndroidManifest.xml`:
- INTERNET
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- READ_EXTERNAL_STORAGE
- WRITE_EXTERNAL_STORAGE
- CAMERA

## Шаг 4: Запуск приложения

### iOS

```bash
npm run ios

# Или запустите в Xcode
open ios/TravellingApp.xcworkspace
```

### Android

```bash
npm run android

# Или запустите в Android Studio
```

## Шаг 5: Отладка

### Включение режима отладки

```bash
npm start
```

В новом терминале:

```bash
# iOS
npm run ios

# Android
npm run android
```

### Просмотр логов

```bash
# React Native логи
npx react-native log-ios
npx react-native log-android
```

## Возможные проблемы

### iOS: CocoaPods ошибки

```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android: Build failed

```bash
cd android
./gradlew clean
cd ..
```

### Metro bundler ошибки

```bash
# Очистка кеша
npm start -- --reset-cache
```

## Дополнительные настройки

### Изменение языка по умолчанию

Откройте `src/i18n/index.ts` и измените:

```typescript
lng: 'ru', // 'ru' для русского или 'en' для английского
```

### Настройка цветов приложения

Основные цвета определены в каждом экране. Вы можете создать отдельный файл `src/constants/colors.ts`:

```typescript
export const Colors = {
  primary: '#007AFF',
  secondary: '#FF6B6B',
  background: '#f5f5f5',
  white: '#fff',
  text: '#333',
  // и т.д.
};
```

### Тестирование на реальном устройстве

#### iOS
1. Подключите iPhone к Mac
2. Откройте `ios/TravellingApp.xcworkspace` в Xcode
3. Выберите ваше устройство в списке
4. Нажмите Run (⌘R)

#### Android
1. Включите режим разработчика на Android устройстве
2. Включите USB отладку
3. Подключите устройство к компьютеру
4. Выполните `adb devices` чтобы убедиться, что устройство видно
5. Запустите `npm run android`

## Полезные команды

```bash
# Обновление зависимостей
npm update

# Проверка TypeScript
npx tsc --noEmit

# Форматирование кода
npx prettier --write "src/**/*.{ts,tsx}"

# Линтинг
npx eslint src/
```

## Дополнительная информация

- [React Native документация](https://reactnative.dev/docs/getting-started)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [Google Maps API](https://developers.google.com/maps/documentation)



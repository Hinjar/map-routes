# TestFlight Setup Guide

## Шаг 2.2: Настройка проекта

1. Откройте проект в Xcode:
```bash
open /Users/zavragaandrey/Desktop/my-apps/travelling-app/ios/TravellingAppTemp.xcworkspace
```

2. В левой панели выберите проект **TravellingAppTemp** (синяя иконка)

3. Выберите таргет **TravellingAppTemp**

4. Вкладка **"General"**:
   - **Display Name:** Travelling App
   - **Bundle Identifier:** com.yourname.travellingapp (тот же, что создали)
   - **Version:** 1.0.0
   - **Build:** 1

5. Вкладка **"Signing & Capabilities"**:
   - ✅ Automatically manage signing
   - **Team:** Выберите ваш Developer Team
   - **Bundle Identifier:** com.yourname.travellingapp

## Шаг 3: Создание приложения в App Store Connect

1. Перейдите на https://appstoreconnect.apple.com/
2. Войдите с вашим Apple ID
3. Нажмите **"My Apps"** → **"+"** → **"New App"**
4. Заполните:
   - **Platform:** iOS
   - **Name:** Travelling App
   - **Primary Language:** Russian
   - **Bundle ID:** com.yourname.travellingapp (выберите из списка)
   - **SKU:** travelling-app-001 (любой уникальный код)
   - **User Access:** Full Access
5. Нажмите **Create**

## Шаг 4: Архивирование приложения

1. В Xcode выберите:
   - Device: **Any iOS Device (arm64)** (НЕ симулятор!)

2. Меню: **Product** → **Clean Build Folder** (Shift+Cmd+K)

3. Меню: **Product** → **Archive**
   - Подождите 5-10 минут (при первой сборке)

4. Откроется окно **Organizer** с вашим архивом

## Шаг 5: Загрузка в App Store Connect

1. В окне **Organizer** выберите ваш архив

2. Нажмите **"Distribute App"**

3. Выберите **"App Store Connect"** → **Next**

4. Выберите **"Upload"** → **Next**

5. Настройки:
   - ✅ Strip Swift symbols
   - ✅ Upload your app's symbols
   - ✅ Manage Version and Build Number
   - **Next**

6. Автоматические подписи:
   - ✅ Automatically manage signing
   - **Next**

7. Проверьте информацию → **Upload**

8. Ждите загрузки (5-10 минут)

## Шаг 6: Настройка TestFlight

1. Вернитесь на https://appstoreconnect.apple.com/

2. Выберите ваше приложение **"Travelling App"**

3. Вкладка **"TestFlight"**

4. Дождитесь, пока build обработается (10-30 минут)
   - Статус изменится на "Ready to Submit"

5. Заполните **Export Compliance**:
   - "Does your app use encryption?" → **No** (если не используете)
   - Сохраните

6. Build станет доступен для тестирования!

## Шаг 7: Добавление тестировщиков

### Внутренние тестировщики (Internal Testing):

1. Вкладка **TestFlight** → **Internal Testing**
2. Нажмите **"+"** рядом с **Testers**
3. Добавьте email адреса тестировщиков
4. Они получат приглашение на email

### Внешние тестировщики (External Testing):

1. Вкладка **TestFlight** → **External Testing**
2. Нажмите **"+"** → **Create New Group**
3. Введите имя группы: "Beta Testers"
4. Добавьте тестировщиков по email
5. Отправьте на проверку (review 1-2 дня)

## Шаг 8: Установка на iPhone

### Для тестировщика:

1. Установите **TestFlight** из App Store на iPhone

2. Откройте email с приглашением

3. Нажмите **"View in TestFlight"**

4. В приложении TestFlight нажмите **"Accept"** → **"Install"**

5. Приложение установится на iPhone!

6. Можете тестировать 90 дней

## Обновление приложения

Когда нужно выпустить новую версию:

1. В Xcode увеличьте **Build** номер:
   - General → Build: 2 (было 1)

2. Повторите Шаги 4-5 (Archive → Upload)

3. Новый build появится в TestFlight через 10-30 минут

4. Тестировщики получат уведомление об обновлении

## Полезные команды

```bash
# Открыть проект
open /Users/zavragaandrey/Desktop/my-apps/travelling-app/ios/TravellingAppTemp.xcworkspace

# Проверить сертификаты
security find-identity -v -p codesigning

# Очистить derived data
rm -rf ~/Library/Developer/Xcode/DerivedData
```

## Troubleshooting

### "No profiles for 'com.yourname.travellingapp'"
- Xcode → Preferences → Accounts → Download Manual Profiles

### "Failed to register bundle identifier"
- Проверьте Bundle ID в developer.apple.com
- Убедитесь что Team правильный

### "Archive не появляется"
- Убедитесь что выбрано "Any iOS Device", а не симулятор
- Product → Clean Build Folder
- Перезапустите Xcode

### "Upload failed"
- Проверьте версию Xcode (нужна последняя)
- Проверьте интернет соединение
- Попробуйте через Application Loader (Xcode → Open Developer Tool → Application Loader)

## Лимиты TestFlight

- ✅ До 10,000 внешних тестировщиков
- ✅ До 100 внутренних тестировщиков  
- ✅ Build работает 90 дней
- ✅ До 100 активных builds одновременно
- ✅ Бесплатно (после оплаты Developer Program)

## Следующие шаги

После тестирования в TestFlight:

1. Соберите отзывы от тестировщиков
2. Исправьте баги
3. Добавьте недостающие функции
4. Когда готовы → отправьте в App Store Review
5. После одобрения → опубликуйте в App Store!

---

## Нужна помощь?

- Apple Developer Support: https://developer.apple.com/support/
- TestFlight документация: https://developer.apple.com/testflight/
- App Store Connect Help: https://help.apple.com/app-store-connect/


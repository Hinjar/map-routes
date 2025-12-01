import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import MapScreen from '../screens/MapScreen';
import RoutesListScreen from '../screens/RoutesListScreen';
import RouteDetailsScreen from '../screens/RouteDetailsScreen';
import CreateRouteScreen from '../screens/CreateRouteScreen';
import CreatePointScreen from '../screens/CreatePointScreen';
import PointDetailsScreen from '../screens/PointDetailsScreen';
import JourneysListScreen from '../screens/JourneysListScreen';
import CreateJourneyScreen from '../screens/CreateJourneyScreen';
import JourneyDetailsScreen from '../screens/JourneyDetailsScreen';
import CategoriesListScreen from '../screens/CategoriesListScreen';
import CreateCategoryScreen from '../screens/CreateCategoryScreen';
import CategoryDetailsScreen from '../screens/CategoryDetailsScreen';

import {KeyPoint, Route, Journey, Category} from '../types/models';

export type RootStackParamList = {
  MainTabs: undefined;
  RouteDetails: {routeId: string};
  CreateRoute: {categoryId?: string};
  EditRoute: {route: Route};
  CreatePoint: {routeId?: string; categoryId?: string};
  EditPoint: {point: KeyPoint};
  PointDetails: {pointId: string};
  CreateJourney: {categoryId?: string};
  EditJourney: {journey: Journey};
  JourneyDetails: {journeyId: string};
  CreateCategory: undefined;
  EditCategory: {category: Category};
  CategoryDetails: {categoryId: string};
};

export type TabParamList = {
  Map: undefined;
  Routes: undefined;
  Journeys: undefined;
  Categories: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName: string;

          if (route.name === 'Map') {
            iconName = 'map';
          } else if (route.name === 'Routes') {
            iconName = 'route';
          } else if (route.name === 'Journeys') {
            iconName = 'explore';
          } else {
            iconName = 'folder';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}>
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{title: 'Карта'}}
      />
      <Tab.Screen
        name="Routes"
        component={RoutesListScreen}
        options={{title: 'Маршруты'}}
      />
      <Tab.Screen
        name="Journeys"
        component={JourneysListScreen}
        options={{title: 'Путешествия'}}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesListScreen}
        options={{title: 'Категории'}}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}>
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="RouteDetails"
          component={RouteDetailsScreen}
          options={{title: 'Детали маршрута'}}
        />
        <Stack.Screen
          name="CreateRoute"
          component={CreateRouteScreen}
          options={{title: 'Создать маршрут'}}
        />
        <Stack.Screen
          name="EditRoute"
          component={CreateRouteScreen}
          options={{title: 'Редактировать маршрут'}}
        />
        <Stack.Screen
          name="CreatePoint"
          component={CreatePointScreen}
          options={{title: 'Добавить точку'}}
        />
        <Stack.Screen
          name="EditPoint"
          component={CreatePointScreen}
          options={{title: 'Редактировать точку'}}
        />
        <Stack.Screen
          name="PointDetails"
          component={PointDetailsScreen}
          options={{title: 'Детали точки'}}
        />
        <Stack.Screen
          name="CreateJourney"
          component={CreateJourneyScreen}
          options={{title: 'Создать путешествие'}}
        />
        <Stack.Screen
          name="EditJourney"
          component={CreateJourneyScreen}
          options={{title: 'Редактировать путешествие'}}
        />
        <Stack.Screen
          name="JourneyDetails"
          component={JourneyDetailsScreen}
          options={{title: 'Детали путешествия'}}
        />
        <Stack.Screen
          name="CreateCategory"
          component={CreateCategoryScreen}
          options={{title: 'Создать категорию'}}
        />
        <Stack.Screen
          name="EditCategory"
          component={CreateCategoryScreen}
          options={{title: 'Редактировать категорию'}}
        />
        <Stack.Screen
          name="CategoryDetails"
          component={CategoryDetailsScreen}
          options={{title: 'Детали категории'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;



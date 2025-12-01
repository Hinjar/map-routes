import React from 'react';
import {StatusBar} from 'react-native';
import {DataProvider} from './contexts/DataContext';
import AppNavigator from './navigation/AppNavigator';
import './i18n';

const App = () => {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#007AFF" />
      <DataProvider>
        <AppNavigator />
      </DataProvider>
    </>
  );
};

export default App;



import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const { token, isLoading } = useAuth();

  // The token is being loaded from SecureStore — please wait.
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4' }}>
        <ActivityIndicator color="#10B981" />
      </View>
    );
  }
  // Token is available — go directly to the dashboard.
  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  // Token no — login
  return <Redirect href="/login" />;
}

import { Redirect } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

export default function Index() {
  return (
    <View style={{ flex: 1, backgroundColor: '#F0FDF4' }}>
      <Redirect href="/login" />
    </View>
  );
}

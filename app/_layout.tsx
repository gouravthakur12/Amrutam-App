import NetInfo from '@react-native-community/netinfo';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppProviders } from '@/src/shared/providers/app-providers';
import { flushQueue } from '@/src/shared/sync/offline-queue';
import { syncHandlers } from '@/src/shared/sync/sync-handlers';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    void flushQueue(syncHandlers);

    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        void flushQueue(syncHandlers);
      }
    });
    return unsubscribe;
  }, []);

  return (
    <AppProviders>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          <Stack.Screen name="consultation/[id]" options={{ title: 'Doctor Details' }} />
          <Stack.Screen name="consultation/upcoming" options={{ title: 'Upcoming Consultations' }} />
          <Stack.Screen name="shop/[id]" options={{ title: 'Product Details' }} />
          <Stack.Screen name="shop/cart" options={{ title: 'Cart' }} />
          <Stack.Screen name="shop/wishlist" options={{ title: 'Wishlist' }} />
          <Stack.Screen name="shop/checkout" options={{ title: 'Checkout' }} />
          <Stack.Screen name="records/[id]" options={{ title: 'Health Record' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AppProviders>
  );
}

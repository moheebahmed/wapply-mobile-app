import * as Device from 'expo-device';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = 'https://web.wapply.ai/api/v1';
const DEVICE_ID_KEY = 'push_device_id';

// Safely get expo-notifications — returns null in Expo Go (SDK 53+)
function getNotifications(): any | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('expo-notifications');
    // Basic sanity check — Expo Go returns a broken module
    if (!mod || typeof mod.setNotificationHandler !== 'function') return null;
    return mod;
  } catch {
    return null;
  }
}

// --- Notification Handler setup (call inside useEffect only) ---
export function setupNotificationHandler(): void {
  const Notifications = getNotifications();
  if (!Notifications) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// --- Add notification response listener (tap handler) ---
export function addNotificationResponseListener(
  callback: (leadId: string) => void
): (() => void) | null {
  const Notifications = getNotifications();
  if (!Notifications) return null;

  const sub = Notifications.addNotificationResponseReceivedListener((response: any) => {
    const data = response?.notification?.request?.content?.data;
    if (data?.lead_id) {
      callback(data.lead_id as string);
    }
  });

  return () => sub?.remove();
}

// --- Permission + FCM token  ---
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  const Notifications = getNotifications();
  if (!Notifications) {
    console.log('expo-notifications not available (Expo Go). Use a dev build.');
    return null;
  }

  if (!Device.isDevice) {
    console.log('Push notifications only work on physical devices.');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const existingPermission = await Notifications.getPermissionsAsync();
  let isGranted: boolean = existingPermission.granted ?? existingPermission.status === 'granted';

  if (!isGranted) {
    const newPermission = await Notifications.requestPermissionsAsync();
    isGranted = newPermission.granted ?? newPermission.status === 'granted';
  }

  if (!isGranted) {
    console.log('Push notification permission not granted.');
    return null;
  }

  const devicePushToken = await Notifications.getDevicePushTokenAsync();
  return devicePushToken.data as string;
}

// --- Device register karna backend pe ---
export async function registerDeviceWithBackend(
  token: string,
  fcmToken: string
): Promise<{ success: true; deviceId: string } | { success: false; error: ApiError }> {
  try {
    const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
    const deviceName = Device.deviceName ?? 'Mobile Device';

    const response = await fetch(`${API_BASE_URL}/push/devices`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        token: fcmToken,
        platform,
        device_name: deviceName,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to register device',
          status: response.status,
        },
      };
    }

    if (data.success && data.data?.id) {
      await SecureStore.setItemAsync(DEVICE_ID_KEY, data.data.id);
      return { success: true, deviceId: data.data.id };
    }

    return {
      success: false,
      error: { message: 'Invalid response from server', status: 0 },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { success: false, error: { message, status: 0 } };
  }
}

// --- Device unregister karna backend se (logout pe) ---
export async function unregisterDeviceFromBackend(
  token: string
): Promise<{ success: true } | { success: false; error: ApiError }> {
  try {
    const deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
    if (!deviceId) return { success: true };

    const response = await fetch(`${API_BASE_URL}/push/devices/${deviceId}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    await SecureStore.deleteItemAsync(DEVICE_ID_KEY);

    if (!response.ok && response.status !== 404) {
      const data = await response.json();
      return {
        success: false,
        error: {
          message: data.message || 'Failed to unregister device',
          status: response.status,
        },
      };
    }

    return { success: true };
  } catch {
    await SecureStore.deleteItemAsync(DEVICE_ID_KEY).catch(() => { });
    return { success: true };
  }
}

// --- Full setup: permission + token + register ---
export async function setupPushNotifications(authToken: string): Promise<void> {
  try {
    const fcmToken = await registerForPushNotificationsAsync();
    if (!fcmToken) return;
    await registerDeviceWithBackend(authToken, fcmToken);
  } catch (err) {
    console.log('Push notification setup error:', err);
  }
}

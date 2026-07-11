import AsyncStorage from '@react-native-async-storage/async-storage';

import { logger } from '@/src/shared/monitoring/logger';

function isNativeModuleUnavailableError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return error.message.includes('Native module is null');
}

export const appStorage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (!value) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage native module unavailable while reading key', { key });
        return null;
      }

      logger.error('Failed to read from app storage', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage native module unavailable while writing key', { key });
        return;
      }

      logger.error('Failed to write to app storage', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage native module unavailable while removing key', { key });
        return;
      }

      logger.error('Failed to remove from app storage', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

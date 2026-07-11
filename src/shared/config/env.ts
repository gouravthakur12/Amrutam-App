import Constants from 'expo-constants';

type ExtraConfig = {
  apiBaseUrl?: string;
};

type ExpoConfigWithExtra = {
  extra?: ExtraConfig;
};

const expoConfig = Constants.expoConfig as ExpoConfigWithExtra | null;

export const env = {
  appName: expoConfig?.name ?? 'AmrutamApp',
  apiBaseUrl: expoConfig?.extra?.apiBaseUrl ?? 'https://dummyjson.com',
  requestTimeoutMs: 12000,
  maxRetryAttempts: 3,
};

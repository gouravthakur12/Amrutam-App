import NetInfo from '@react-native-community/netinfo';

import { env } from '@/src/shared/config/env';
import { logger } from '@/src/shared/monitoring/logger';
import { appStorage } from '@/src/shared/storage/app-storage';
import { storageKeys } from '@/src/shared/storage/storage-keys';

export type QueueStatus = 'pending' | 'processing' | 'failed' | 'done';

export type QueueItem = {
  id: string;
  module: 'consultation' | 'shop' | 'records';
  operation: string;
  payload: unknown;
  createdAt: number;
  retryCount: number;
  status: QueueStatus;
};

export type QueueHandlers = {
  [operation: string]: (item: QueueItem) => Promise<void>;
};

async function readQueue(): Promise<QueueItem[]> {
  const value = await appStorage.get<QueueItem[]>(storageKeys.queue);
  return value ?? [];
}

async function writeQueue(items: QueueItem[]): Promise<void> {
  await appStorage.set(storageKeys.queue, items);
}

export async function enqueue(item: Omit<QueueItem, 'retryCount' | 'status'>): Promise<void> {
  const queue = await readQueue();
  queue.push({
    ...item,
    retryCount: 0,
    status: 'pending',
  });
  await writeQueue(queue);
}

async function processItem(item: QueueItem, handlers: QueueHandlers): Promise<QueueItem> {
  const handler = handlers[item.operation];

  if (!handler) {
    return {
      ...item,
      status: 'failed',
      retryCount: item.retryCount + 1,
    };
  }

  try {
    await handler(item);
    return {
      ...item,
      status: 'done',
    };
  } catch {
    return {
      ...item,
      status: 'failed',
      retryCount: item.retryCount + 1,
    };
  }
}

export async function flushQueue(handlers: QueueHandlers): Promise<void> {
  const state = await NetInfo.fetch();

  if (!state.isConnected) {
    return;
  }

  const queue = await readQueue();
  if (queue.length === 0) {
    return;
  }

  const next: QueueItem[] = [];

  for (const item of queue) {
    if (item.retryCount >= env.maxRetryAttempts) {
      logger.error('Queue item reached retry limit', { id: item.id, operation: item.operation });
      continue;
    }

    const result = await processItem(item, handlers);

    if (result.status !== 'done') {
      next.push(result);
    }
  }

  await writeQueue(next);
}

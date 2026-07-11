import { httpRequest } from '@/src/shared/api/http-client';
import { logger } from '@/src/shared/monitoring/logger';
import { QueueHandlers, QueueItem } from '@/src/shared/sync/offline-queue';

type ConsultationBookPayload = {
  doctorId: string;
  slot: string;
  fee: number;
};

type ConsultationCancelPayload = {
  bookingId: string;
};

type CartMutationPayload = {
  productId: string;
  quantity: number;
};

type CartClearPayload = {
  reason: string;
};

type WishlistTogglePayload = {
  productId: string;
  enabled: boolean;
};

type RecordReviewedPayload = {
  recordId: string;
  reviewed: boolean;
};

function isConsultationBookPayload(value: unknown): value is ConsultationBookPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<ConsultationBookPayload>;
  return (
    typeof payload.doctorId === 'string' &&
    typeof payload.slot === 'string' &&
    typeof payload.fee === 'number'
  );
}

function isConsultationCancelPayload(value: unknown): value is ConsultationCancelPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<ConsultationCancelPayload>;
  return typeof payload.bookingId === 'string';
}

function isCartMutationPayload(value: unknown): value is CartMutationPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<CartMutationPayload>;
  return typeof payload.productId === 'string' && typeof payload.quantity === 'number';
}

function isCartClearPayload(value: unknown): value is CartClearPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<CartClearPayload>;
  return typeof payload.reason === 'string';
}

function isWishlistTogglePayload(value: unknown): value is WishlistTogglePayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<WishlistTogglePayload>;
  return typeof payload.productId === 'string' && typeof payload.enabled === 'boolean';
}

function isRecordReviewedPayload(value: unknown): value is RecordReviewedPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<RecordReviewedPayload>;
  return typeof payload.recordId === 'string' && typeof payload.reviewed === 'boolean';
}

async function syncConsultationBook(item: QueueItem): Promise<void> {
  if (!isConsultationBookPayload(item.payload)) {
    throw new Error('Invalid payload for consultation:book');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Consultation booking sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced booking operation', { id: item.id, operation: item.operation });
}

async function syncConsultationCancel(item: QueueItem): Promise<void> {
  if (!isConsultationCancelPayload(item.payload)) {
    throw new Error('Invalid payload for consultation:cancel');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Consultation cancel sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced cancel operation', { id: item.id, operation: item.operation });
}

async function syncCartAdd(item: QueueItem): Promise<void> {
  if (!isCartMutationPayload(item.payload)) {
    throw new Error('Invalid payload for shop:cart:add');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Cart add sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced cart add operation', { id: item.id, operation: item.operation });
}

async function syncCartRemove(item: QueueItem): Promise<void> {
  if (!isCartMutationPayload(item.payload)) {
    throw new Error('Invalid payload for shop:cart:remove');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Cart remove sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced cart remove operation', { id: item.id, operation: item.operation });
}

async function syncCartClear(item: QueueItem): Promise<void> {
  if (!isCartClearPayload(item.payload)) {
    throw new Error('Invalid payload for shop:cart:clear');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Cart clear sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced cart clear operation', { id: item.id, operation: item.operation });
}

async function syncWishlistToggle(item: QueueItem): Promise<void> {
  if (!isWishlistTogglePayload(item.payload)) {
    throw new Error('Invalid payload for shop:wishlist:toggle');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Wishlist toggle sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced wishlist toggle operation', { id: item.id, operation: item.operation });
}

async function syncRecordReviewed(item: QueueItem): Promise<void> {
  if (!isRecordReviewedPayload(item.payload)) {
    throw new Error('Invalid payload for records:mark-reviewed');
  }

  await httpRequest('/posts/add', {
    method: 'POST',
    body: {
      title: 'Record reviewed sync',
      body: JSON.stringify(item.payload),
      userId: 1,
    },
  });

  logger.info('Synced record reviewed operation', { id: item.id, operation: item.operation });
}

export const syncHandlers: QueueHandlers = {
  'consultation:book': syncConsultationBook,
  'consultation:cancel': syncConsultationCancel,
  'shop:cart:add': syncCartAdd,
  'shop:cart:remove': syncCartRemove,
  'shop:cart:clear': syncCartClear,
  'shop:wishlist:toggle': syncWishlistToggle,
  'records:mark-reviewed': syncRecordReviewed,
};

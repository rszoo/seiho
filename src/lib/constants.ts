/**
 * @internal
 * Toaster id
 */
export const TOASTER_ID = 'app-toaster';

/**
 * @internal
 * Category id
 */
export const DEFAULT_CATEGORY_ID = 1;

// --------------------------------------------------

export const LABELS = {
  product: '商材',
  tag: 'タグ',
};

export const MENUS = {
  home: {
    href: '/',
    label: 'ホーム',
  },
  product: {
    href: '/products',
    label: '商材一覧',
  },
  productApi: {
    href: '/api/products',
    label: '商材API',
  },
  tag: {
    href: '/tags',
    label: 'タグ一覧',
  },
  tagApi: {
    href: '/api/tags',
    label: 'タグAPI',
  },
  categoryApi: {
    href: '/api/tag-categories',
    label: 'カテゴリAPI',
  },
};

// --------------------------------------------------

/**
 * 「 Intent × Phase 」
 */
export enum MessageMap {
  CreateSucceeded = 'success.create',
  UpdateSucceeded = 'success.update',
  DeleteSucceeded = 'success.delete',
  EnableSucceeded = 'success.enable',
  DisableSucceeded = 'success.disable',

  CreateFailed = 'failure.create',
  UpdateFailed = 'failure.update',
  DeleteFailed = 'failure.delete',

  CreateInProgress = 'progress.create',
  UpdateInProgress = 'progress.update',
  DeleteInProgress = 'progress.delete',

  DeleteConfirmTitle = 'confirm.delete.title',
  DeleteConfirmBody = 'confirm.delete.body',

  // ===== error (generic) =====
  ValidationError = 'error.validation',
  NotFoundError = 'error.not_found',
  ConflictError = 'error.conflict',
  UnknownError = 'error.unknown',
}

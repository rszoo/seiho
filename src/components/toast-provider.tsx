'use client';

import * as React from 'react';

import type { MessageKey } from '@/lib/utils';

import {
  Toast,
  Toaster,
  ToastIntent,
  ToastTitle,
  useToastController,
} from '@fluentui/react-components';

import { TOASTER_ID } from '@/lib/constants';
import { t } from '@/lib/utils';

export type ToastApi = {
  success: (key: MessageKey, params?: Record<string, string>) => void;
  successRaw: (message: string) => void;
  error: (key: MessageKey, params?: Record<string, string>) => void;
  errorRaw: (message: string) => void;
  info: (key: MessageKey, params?: Record<string, string>) => void;
};

const ToastContext = React.createContext<ToastApi | null>(null);

export function ToastProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { dispatchToast } = useToastController(TOASTER_ID);

  const show = React.useCallback(
    (message: string, { intent = 'info' }: { intent?: ToastIntent } = {}) => {
      dispatchToast(
        <Toast>
          <ToastTitle> {message} </ToastTitle>
        </Toast>,
        { intent },
      );
    },
    [dispatchToast],
  );

  const api = React.useMemo<ToastApi>(
    () => ({
      success: (key, params) => {
        show(t(key, params), { intent: 'success' });
      },

      successRaw: (message) => {
        show(message, { intent: 'success' });
      },

      error: (key, params) => {
        show(t(key, params), { intent: 'error' });
      },

      errorRaw: (message) => {
        show(message, { intent: 'error' });
      },

      info: (key, params) => {
        show(t(key, params), { intent: 'info' });
      },
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toaster toasterId={TOASTER_ID} />
    </ToastContext.Provider>
  );
}

export function useAppToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useAppToast must be used within ToastProvider');
  }
  return ctx;
}

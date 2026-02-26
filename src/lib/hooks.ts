import * as React from 'react';

import type { MessageKey } from './utils';

import { t as _t } from './utils';

function useMessage() {
  const t = React.useCallback(
    (key: MessageKey, params?: Record<string, string>) => _t(key, params),
    [],
  );

  return { t };
}

export { useAppToast } from '../components/toast-provider';

export { useMessage };

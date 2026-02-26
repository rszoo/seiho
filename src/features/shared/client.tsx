'use client';

import * as React from 'react';

import type { ActionResult } from '@/types';
import type { ProductProps } from '../products/types';
import type { TagProps } from '../tags';

import { useRouter } from 'next/navigation';

import { useAppToast } from '@/lib/hooks';
import { t } from '@/lib/utils';

const initialState: ActionResult = { success: true };

function useActions<T extends ProductProps | TagProps>(
  // initial: T[],
  options: {
    reducer: (_: unknown, formData: FormData) => Promise<ActionResult>;
    deleteAction: (id: number) => Promise<unknown>;
    toggleAction: (id: number, nextState: boolean) => Promise<unknown>;
    editKey?: string;
    mapDeleteConfirm?: (entity: T) => string;
  },
) {
  const {
    reducer,
    deleteAction,
    toggleAction,
    editKey = 'edit',
    mapDeleteConfirm = (e) => String(e.id),
  } = options;

  const router = useRouter();
  // const reducer = saveTagAction.bind(null, 1);
  const [state, action, pending] = React.useActionState(reducer, initialState);
  // const [editing, setEditing] = React.useState<Entity | null>(null);
  const toast = useAppToast();

  const save = (formData: FormData) => {
    // TODO 保存処理
    action(formData);
    if (state.success) {
      edit(null);
      toast.success('success.update');
    } else {
      toast.error('failure.update');
    }
  };

  const edit = (entity: T | null) => {
    // TODO 編集処理
    if (entity) {
      router.push(`?${editKey}=${entity.id}`);
    } else {
      router.push('?');
    }
  };

  const remove = async (entity: T) => {
    // TODO 削除処理
    if (!entity.id) return;

    const label = mapDeleteConfirm(entity);
    if (!confirm(t('confirm.delete.body', { label }))) return;

    try {
      await deleteAction(entity.id);
    } catch {
      toast.error('failure.delete');
    }
  };

  const toggle = async (entity: T) => {
    // TODO 切り替え処理
    if (!entity.id) return;
    try {
      await toggleAction(entity.id, !entity.isActive);
    } catch {
      toast.error('failure.update');
    }
  };

  return { pending, state, toast, save, edit, remove, toggle };
}

export { useActions };

import { MessageMap } from './constants';
import rawJa from './json/ja.json';

export const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

const ja = {
  ...rawJa,
  ...{
    // [MessageMap.CreateSucceeded]: `「{label}」を${rawJa['success.create']}`,
    // [MessageMap.UpdateSucceeded]: `「{label}」を${rawJa['success.update']}`,
    [MessageMap.DeleteSucceeded]: `「{label}」を${rawJa['success.delete']}`,
    [MessageMap.EnableSucceeded]: `「{label}」を${rawJa['success.enable']}`,
    [MessageMap.DisableSucceeded]: `「{label}」を${rawJa['success.disable']}`,

    [MessageMap.CreateInProgress]: `${rawJa['progress.create']}…`,
    [MessageMap.UpdateInProgress]: `${rawJa['progress.update']}…`,
    [MessageMap.DeleteInProgress]: `${rawJa['progress.delete']}…`,

    [MessageMap.DeleteConfirmTitle]: '削除確認',
    [MessageMap.DeleteConfirmBody]: `{label}を${rawJa['confirm.delete']}`,

    [MessageMap.ValidationError]: '入力内容にエラーがあります',
    [MessageMap.NotFoundError]: '対象が見つかりません',
    [MessageMap.ConflictError]: '既に存在します',
    [MessageMap.UnknownError]: '予期しないエラーが発生しました',
  },
} satisfies Record<MessageMap, string>;

export type MessageKey = MessageMap | `${MessageMap}`;

export function t(
  // key: MessageMap | `${MessageMap}`,
  key: MessageKey,
  params?: Record<string, string>,
): string {
  const message = ja[key as MessageMap];

  if (!message) {
    return typeof key === 'string' ? key : String(key);
  }

  if (!params) return message;

  return message.replace(/\{(\w+)\}/g, (_, k) => {
    return params[k] ?? `{${k}}`;
  });
}

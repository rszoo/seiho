'use server';

import type { ActionResult } from '@/types';

import { DrizzleQueryError } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { tags } from '@/db';
import { softDeleteAction, updateActiveAction } from '@/lib/actions';
import { DEFAULT_CATEGORY_ID, MENUS } from '@/lib/constants';
import { TagInfra, TagUpsertInfra } from '@/lib/impl/drizzle';

const categoryId = DEFAULT_CATEGORY_ID;
const path = MENUS.tag.href;

export async function listTags() {
  return TagInfra.query(categoryId);
}

export async function saveTagAction(
  _: unknown,
  formData: FormData,
): Promise<ActionResult> {
  const rows = Object.fromEntries(formData);
  const entity = TagUpsertInfra.fromUpsertSchema({ categoryId, ...rows });

  if (!entity.parsed.success) {
    return {
      success: false,
      type: 'invalid',
      errors: entity.parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await entity.upsert();

    revalidatePath(path);
    return { success: true };
  } catch (e: unknown) {
    console.error(e);
    if (
      e instanceof DrizzleQueryError &&
      e.cause instanceof Error &&
      'code' in e.cause
    ) {
      return {
        success: false,
        type: 'unknown',
        message: `${e.cause.code}: ${e.cause.message}`,
      };
    }
    return { success: false, type: 'unknown' };
  }
}

export async function deleteTagAction(
  // z.infer<typeof deleteSchema>
  id: number,
) {
  const result = await softDeleteAction(tags, id);

  revalidatePath(path);
  return result;
}

export async function setTagActiveAction(
  // z.infer<typeof updateActiveSchema>
  id: number,
  isActive: boolean,
) {
  const result = await updateActiveAction(tags, id, isActive);

  revalidatePath(path);
  return result;
}

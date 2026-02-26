'use server';

import type { ActionResult } from '@/types';

import { DrizzleQueryError } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { products } from '@/db';
import { softDeleteAction, updateActiveAction } from '@/lib/actions';
import { MENUS } from '@/lib/constants';
import { ProductInfra, ProductUpsertInfra } from '@/lib/impl/drizzle';

const path = MENUS.product.href;

export async function listProducts() {
  return ProductInfra.query();
}

export async function saveProductAction(
  _: unknown,
  formData: FormData,
): Promise<ActionResult> {
  const rows = Object.fromEntries(formData);
  const entity = ProductUpsertInfra.fromUpsertSchema({
    ...rows,
    tagIds: formData.getAll('tagIds'),
  });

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

export async function deleteProductAction(
  // z.infer<typeof deleteSchema>
  id: number,
) {
  const result = await softDeleteAction(products, id);

  revalidatePath(path);
  return result;
}

export async function setProductActiveAction(
  // z.infer<typeof updateActiveSchema>
  id: number,
  isActive: boolean,
) {
  const result = await updateActiveAction(products, id, isActive);

  revalidatePath(path);
  return result;
}

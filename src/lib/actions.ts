'use server';

import type { InferSelectModel } from 'drizzle-orm';

import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { db, products, tags } from '@/db';

const identifiableSchema = z.object({
  id: z.number().int(),
});

export async function softDeleteAction(
  table: typeof products | typeof tags,
  // identifiable
  id: number,
): Promise<InferSelectModel<typeof products | typeof tags>> {
  const parsed = identifiableSchema.parse({ id });
  const [result] = await db
    .update(table)
    .set({
      isActive: false,
      deletedAt: new Date(),
    })
    .where(eq(table.id, parsed.id))
    .returning();

  return result;
}

const isActiveUpdatableSchema = identifiableSchema.extend({
  isActive: z.coerce.boolean(),
});

export async function updateActiveAction(
  table: typeof products | typeof tags,
  // identifiable
  id: number,
  isActive: boolean,
): Promise<InferSelectModel<typeof products | typeof tags>> {
  const parsed = isActiveUpdatableSchema.parse({ id, isActive });
  const [result] = await db
    .update(table)
    .set({
      isActive: parsed.isActive,
    })
    .where(eq(table.id, parsed.id))
    .returning();

  return result;
}

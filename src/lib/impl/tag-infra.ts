import type { SQL } from 'drizzle-orm';
import type { ZodSafeParseResult, ZodType } from 'zod';

import { and, eq, isNull } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';

import { db, tagCategories, tags } from '@/db';
import { DEFAULT_CATEGORY_ID } from '../constants';
import { emptyToUndefined } from '../utils';

// ---------- 共通 ----------

const _tagsInsertSchema = createInsertSchema(tags, {
  categoryId: z.preprocess(emptyToUndefined, z.coerce.number().optional()),
  filterRank: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, '0以上').optional(),
  ),
  isActive: z.preprocess(emptyToUndefined, z.coerce.boolean().optional()),
}).omit({
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

// ---------- タグ ----------

class TagInfra {
  static query(categoryId: number) {
    const conditions = and(
      eq(tags.categoryId, categoryId),
      eq(tags.isActive, true),
      isNull(tags.deletedAt),
    );

    return db
      .select({
        id: tags.id,
        // categoryId: false,
        label: tags.label,
        description: tags.description,
        filterRank: tags.filterRank,
        // sortOrder: false,
        isActive: tags.isActive,
      })
      .from(tags)
      .where(conditions)
      .orderBy(tags.sortOrder, tags.label);
  }

  static query2(conditions: SQL[] = []) {
    const whereClause = and(
      eq(tags.isActive, true),
      isNull(tags.deletedAt),
      ...conditions,
    );

    return db
      .select({
        category: tagCategories.name,
        label: tags.label,
        description: tags.description,
        filterRank: tags.filterRank,
      })
      .from(tags)
      .leftJoin(
        tagCategories,
        and(
          eq(tagCategories.id, tags.categoryId),
          isNull(tagCategories.deletedAt),
        ),
      )
      .where(whereClause)
      .orderBy(tags.sortOrder, tags.label);
  }
}

const tagsUpsertSchema = _tagsInsertSchema.extend({
  id: z.preprocess(emptyToUndefined, z.coerce.number().optional()),
});

class TagUpsertInfra<
  // TagUpsertInfra
  TSchema extends ZodType,
  TParsed = z.infer<TSchema>,
> {
  private constructor(
    readonly schema: TSchema,
    readonly parsed: ZodSafeParseResult<TParsed>,
  ) {}

  async upsert(this: TagUpsertInfra<typeof tagsUpsertSchema>) {
    if (!this.parsed.success) {
      throw this.parsed.error;
    }
    const { id, categoryId, ...values } = this.parsed.data;

    if (id) {
      const [result] = await db
        .update(tags)
        .set(values)
        .where(eq(tags.id, id))
        .returning();
      return result;
    }

    const [result] = await db
      .insert(tags)
      .values({ ...values, categoryId: categoryId ?? DEFAULT_CATEGORY_ID })
      .returning();

    return result;
  }

  static fromUpsertSchema(data: unknown) {
    const parsed = tagsUpsertSchema.safeParse(data);
    return new TagUpsertInfra(tagsUpsertSchema, parsed);
  }
}

export { TagInfra, TagUpsertInfra };

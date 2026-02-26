import type { ZodSafeParseResult, ZodType } from 'zod';

import { and, eq, gte, inArray, isNull, sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';

import { db, products, productTags, tags } from '@/db';
import { emptyToUndefined } from '../utils';

// ---------- 共通 ----------

const _productsInsertSchema = createInsertSchema(products, {
  isActive: z.preprocess(emptyToUndefined, z.coerce.boolean().optional()),
}).omit({
  effectiveFrom: true,
  effectiveTo: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

// ---------- 商材 ----------

class ProductInfra {
  static query() {
    return db.query.products.findMany({
      columns: {
        id: true,
        code: true,
        name: true,
        description: true,
        // effectiveFrom: false,
        // effectiveTo: false,
        isActive: true,
      },
      where: { deletedAt: { isNull: true } },
      orderBy: { code: 'asc' },
      with: {
        tags: {
          columns: { id: true, label: true },
          where: { deletedAt: { isNull: true } },
        },
      },
    });
  }

  static async query2(tagIds: number[] = [], rank: number = 0) {
    if (tagIds.length === 0) {
      return db
        .select({
          code: products.code,
          name: products.name,
          description: products.description,
        })
        .from(products)
        .where(and(eq(products.isActive, true), isNull(products.deletedAt)))
        .orderBy(products.code);
    }

    const count = await db.$count(
      tags,
      and(
        inArray(tags.id, tagIds),
        gte(tags.filterRank, rank),
        eq(tags.isActive, true),
        isNull(tags.deletedAt),
      ),
    );

    if (count === 0) {
      return [];
    }

    const subquery = db
      .select({
        productId: productTags.productId,
      })
      .from(productTags)
      .innerJoin(tags, eq(tags.id, productTags.tagId))
      .where(
        and(
          inArray(productTags.tagId, tagIds),
          gte(tags.filterRank, rank),
          eq(tags.isActive, true),
          isNull(tags.deletedAt),
        ),
      )
      .groupBy(productTags.productId)
      .having(sql`count(*) = ${count}`)
      .as('internal');

    return db
      .select({
        code: products.code,
        name: products.name,
        description: products.description,
      })
      .from(products)
      .innerJoin(subquery, eq(subquery.productId, products.id))
      .where(and(eq(products.isActive, true), isNull(products.deletedAt)))
      .orderBy(products.code);
  }
}

const productsUpsertSchema = _productsInsertSchema.extend({
  id: z.preprocess(emptyToUndefined, z.coerce.number().optional()),
  tagIds: z.array(z.coerce.number()).optional(),
});

class ProductUpsertInfra<
  // ProductUpsertInfra
  TSchema extends ZodType,
  TParsed = z.infer<TSchema>,
> {
  private constructor(
    readonly schema: TSchema,
    readonly parsed: ZodSafeParseResult<TParsed>,
  ) {}

  upsert(this: ProductUpsertInfra<typeof productsUpsertSchema>) {
    return this.upsertWithTags();
  }

  upsertWithTags(this: ProductUpsertInfra<typeof productsUpsertSchema>) {
    if (!this.parsed.success) {
      throw this.parsed.error;
    }
    const { id, tagIds = [], ...values } = this.parsed.data;

    return db.transaction(async (tx) => {
      const [result] = id
        ? await tx
            .update(products)
            .set(values)
            .where(eq(products.id, id))
            .returning()
        : await tx.insert(products).values(values).returning();

      await tx.delete(productTags).where(eq(productTags.productId, result.id));

      const uniqueTagIds = [...new Set(tagIds)];
      if (uniqueTagIds.length > 0) {
        await tx.insert(productTags).values(
          uniqueTagIds.map((tagId) => ({
            productId: result.id,
            tagId,
          })),
        );
      }

      return result;
    });
  }

  static fromUpsertSchema(data: unknown) {
    const parsed = productsUpsertSchema.safeParse(data);
    return new ProductUpsertInfra(productsUpsertSchema, parsed);
  }
}

export { ProductInfra, ProductUpsertInfra };

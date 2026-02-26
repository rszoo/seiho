import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

export const products = pgTable(
  'products',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    code: varchar({ length: 50 })
      .notNull()
      .unique(),
    name: varchar({ length: 100 })
      .notNull(),
    description: text(),
    effectiveFrom: date('effective_from'),
    effectiveTo: date('effective_to'),
    isActive: boolean('is_active')
      .default(true)
      .notNull(),
    createdAt: timestamp('created_at')
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at')
      .$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => [
    index().on(table.isActive),
  ],
);

export const tagCategories = pgTable(
  'tag_categories',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 100 })
      .notNull(),
    description: text(),
    createdAt: timestamp('created_at')
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at')
      .$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at'),
  },
);

export const tags = pgTable(
  'tags',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    categoryId: integer('category_id')
      .notNull()
      .references(() => tagCategories.id),
    label: varchar({ length: 100 })
      .notNull(),
    description: text(),
    filterRank: integer('filter_rank')
      .default(0)
      .notNull(),
    sortOrder: integer('sort_order')
      .default(0)
      .notNull(),
    isActive: boolean('is_active')
      .default(true)
      .notNull(),
    createdAt: timestamp('created_at')
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at')
      .$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => [
    uniqueIndex().on(table.categoryId, table.label),
    index().on(table.isActive),
  ],
);

export const productTags = pgTable(
  'product_tags',
  {
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    tagId: integer('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at')
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.tagId] }),
    index().on(table.tagId, table.productId),
  ],
);

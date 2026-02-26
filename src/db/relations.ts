import * as schema from './schema';

import { defineRelations } from 'drizzle-orm';

export const relations = defineRelations(schema, (r) => ({
  products: {
    tags: r.many.tags({
      from: r.products.id.through(r.productTags.productId),
      to: r.tags.id.through(r.productTags.tagId),
    }),
  },
  tags: {
    products: r.many.products(),
    tagCategory: r.one.tagCategories({
      from: r.tags.categoryId,
      to: r.tagCategories.id,
    }),
  },
  tagCategories: {
    tags: r.many.tags(),
  },
}));

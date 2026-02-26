import type { Tagging } from '../types';

import { listTags } from '@/features/tags';
import { listProducts } from '../actions';
import { ClientPage } from './client';

export async function ServerPage() {
  const entities = await listProducts();
  const tagEntities = await listTags();
  const allTags: Tagging[] = tagEntities.map(({ id, label }) => ({
    id,
    label,
  }));

  return (
    // ClientPage
    <ClientPage initialEntities={entities} allTags={allTags} />
  );
}

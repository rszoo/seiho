import { listTags } from '../actions';
import { ClientPage } from './client';

export async function ServerPage() {
  // const categoryId = 1;
  const entities = await listTags();

  return (
    // ClientPage
    <ClientPage initialEntities={entities} />
  );
}

import { drizzle } from 'drizzle-orm/node-postgres';

import { relations } from './relations';

// You can specify any property from the node-postgres connection options
const db = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
  },
  relations,
});

export * from './schema';
export { db };

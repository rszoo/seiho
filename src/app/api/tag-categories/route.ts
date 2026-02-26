import { NextResponse } from 'next/server';

import { db } from '@/db';

export async function GET() {
  const data = await db.query.tagCategories.findMany({
    columns: {
      name: true,
      description: true,
    },
    where: { deletedAt: { isNull: true } },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(data);
}

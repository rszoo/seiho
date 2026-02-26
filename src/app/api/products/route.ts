import { NextRequest, NextResponse } from 'next/server';

import { ProductInfra } from '@/lib/impl/drizzle';

export async function GET(req: NextRequest) {
  const tagIds = req.nextUrl.searchParams
    .getAll('tag')
    .map(Number)
    .filter((n) => !Number.isNaN(n));

  const rank = Number(req.nextUrl.searchParams.get('rank') ?? 0);

  if (tagIds.length === 0) {
    const data = await ProductInfra.query2();
    return NextResponse.json(data);
  }

  const data = await ProductInfra.query2(tagIds, rank);

  return NextResponse.json(data);
}

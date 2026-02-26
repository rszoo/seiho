import { NextResponse } from 'next/server';

import { TagInfra } from '@/lib/impl/drizzle';

export async function GET() {
  const data = await TagInfra.query2();
  return NextResponse.json(data);
}

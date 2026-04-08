import { NextResponse } from 'next/server';
import { Pakasir } from '@/lib/pakasir';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get('ref');

  if (!ref) {
    return NextResponse.json({ status: 'error', message: 'Reference ID missing' }, { status: 400 });
  }

  const result = await Pakasir.checkStatus(ref);
  return NextResponse.json(result);
}

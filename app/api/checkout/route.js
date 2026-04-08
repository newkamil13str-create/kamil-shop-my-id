import { NextResponse } from 'next/server';
import { Pakasir } from '@/lib/pakasir';

export async function POST(req) {
  try {
    const { amount, customerName, notes } = await req.json();
    const result = await Pakasir.createInvoice(amount, customerName, notes);
    
    if (result.status === 'success') {
      return NextResponse.json(result);
    } else {
      return NextResponse.json({ status: 'error', message: result.message }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ status: 'error', message: 'Internal Server Error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getMembersCatalogue } from '@/lib/membersCatalogue';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const members = await getMembersCatalogue();

  return NextResponse.json(
    {
      members,
      totalMembers: members.length,
      totalImages: members.reduce((sum, m) => sum + m.images.length, 0),
      updatedAt: Date.now(),
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    }
  );
}

import fs from 'node:fs/promises';
import { NextResponse } from 'next/server';
import { resolveMemberImageFile } from '@/lib/membersCatalogue';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const resolved = await resolveMemberImageFile(slug ?? []);

  if (!resolved) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const fileBuffer = await fs.readFile(resolved.filePath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': resolved.contentType,
        'Cache-Control': 'no-cache, must-revalidate',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}

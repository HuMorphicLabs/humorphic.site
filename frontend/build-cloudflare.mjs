import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { tsImport } from 'tsx/esm/api';

const require = createRequire(import.meta.url);
execFileSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CLOUDFLARE_BUILD: '1', NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '/api/v1' },
});
copyFileSync('out/gradia/index.html', 'out/index.html');

const { getMembersCatalogue, resolveMemberImageFile } = await tsImport('./src/lib/membersCatalogue.ts', import.meta.url);
const members = await getMembersCatalogue();
const images = members.flatMap(member => member.images);
mkdirSync('out/lab-members', { recursive: true });
for (const image of images) {
  const slug = new URL(image.url, 'https://humorphichlabs.club').pathname.split('/').slice(3).map(decodeURIComponent);
  const source = await resolveMemberImageFile(slug);
  if (!source) throw new Error('Missing member image ' + image.url);
  const target = join('out/lab-members/media', ...slug);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source.filePath, target);
}
writeFileSync('out/lab-members/catalogue', JSON.stringify({
  members, totalMembers: members.length, totalImages: images.length, updatedAt: Date.now()
}));
writeFileSync('out/_headers', '/lab-members/catalogue\n  Content-Type: application/json\n  Cache-Control: no-cache\n');

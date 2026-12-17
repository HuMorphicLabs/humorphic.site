import fs from 'node:fs/promises';
import path from 'node:path';
import {
  CLUB_LEADERSHIP,
  MEMBERSHIP_DIRECTORY,
  UniqueMemberDirectoryEntry,
} from '@/config/teamData';

export interface MemberImageItem {
  filename: string;
  url: string;
  updatedAt: number;
}

export interface MemberProfileItem {
  id: string;
  folderName: string;
  name: string;
  title: string;
  order: number;
  images: MemberImageItem[];
}

interface RawMetaOverride {
  name?: string;
  title?: string;
  role?: string;
  order?: number;
}

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
]);

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

const FOLDER_ALIASES: Record<string, string> = {
  junaid: 'juned khan',
  juned: 'juned khan',
  akshansh: 'akshansh tamrakar',
  rahul: 'rahul tamrakar',
  sachin: 'sachin vishwakarma',
  rajneesh: 'rajneesh pachouri',
  vanshika: 'vanshika vishwakarma',
  arohi: 'arohi chaurasia',
  anshul: 'anshul richhariya',
  devkinandan: 'devkinandan',
  himesh: 'himesh dutt',
  pavan: 'pavan sen',
  priyangi: 'priyangi soni',
  rama: 'rama vishwakarma',
  rishi: 'rishi vishwakarma',
  rohit: 'rohit basrani',
  rupesh: 'rupesh sahu',
  sahil: 'sahil rai kajar',
  shivani: 'shivani vishwakarma',
  shubham: 'shubham vishwakarma',
  aryaman: 'aryaman kesarwani',
};

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function formatDisplayName(folderName: string): string {
  return folderName
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function parseFolderNameAndTitle(folderName: string): {
  parsedName: string;
  parsedTitle?: string;
} {
  const doubleUnderscore = folderName.split('__');
  if (doubleUnderscore.length >= 2) {
    const namePart = formatDisplayName(doubleUnderscore[0]);
    const titlePart = formatDisplayName(doubleUnderscore.slice(1).join(' '));
    if (namePart && titlePart) {
      return { parsedName: namePart, parsedTitle: titlePart };
    }
  }

  const dashSplit = folderName.split(/\s+-\s+/);
  if (dashSplit.length >= 2) {
    const namePart = formatDisplayName(dashSplit[0]);
    const titlePart = dashSplit.slice(1).join(' - ').trim();
    if (namePart && titlePart) {
      return { parsedName: namePart, parsedTitle: titlePart };
    }
  }

  return { parsedName: formatDisplayName(folderName) };
}

function resolveDirectoryEntry(
  rawName: string
): { name: string; title: string; priority: number } | null {
  const trimmed = rawName.trim().toLowerCase();
  const aliasTarget = FOLDER_ALIASES[trimmed] ?? trimmed;
  const normalizedTarget = normalizeKey(aliasTarget);

  if (
    normalizeKey(CLUB_LEADERSHIP.hod.name) === normalizedTarget ||
    normalizeKey(CLUB_LEADERSHIP.hod.name.split(' ')[0]) === normalizedTarget
  ) {
    return {
      name: CLUB_LEADERSHIP.hod.name,
      title: CLUB_LEADERSHIP.hod.roleTitle,
      priority: 1,
    };
  }

  const directoryMatch: UniqueMemberDirectoryEntry | undefined =
    MEMBERSHIP_DIRECTORY.find((entry) => {
      const fullNorm = normalizeKey(entry.name);
      const firstNorm = normalizeKey(entry.name.split(' ')[0]);
      return fullNorm === normalizedTarget || firstNorm === normalizedTarget;
    });

  if (directoryMatch) {
    let title = directoryMatch.designation;
    if (title === 'Team Member' && directoryMatch.teams.length > 0) {
      title = directoryMatch.teams[0].replace(/\s*Team$/i, '');
    }
    const priority = directoryMatch.isClubLead
      ? 2
      : directoryMatch.isTeamLead
      ? 3
      : 4;
    return {
      name: directoryMatch.name,
      title,
      priority,
    };
  }

  return null;
}

function getTitlePriority(title: string, fallbackPriority = 5): number {
  const lower = title.toLowerCase();
  if (/\bfounder\b/.test(lower)) return 0;
  if (/\bpresident\b/.test(lower) && !/\bvice\b/.test(lower)) return 1;
  if (/\bhead of department\b|\bhod\b|\bclub lead\b|\bvice president\b/.test(lower))
    return 2;
  if (/\blead\b/.test(lower)) return 3;
  return fallbackPriority;
}

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function getMemberDirectories(): Promise<string[]> {
  const candidates = [
    path.resolve(process.cwd(), '..', 'public', 'images', 'members'),
    path.resolve(process.cwd(), 'public', 'images', 'members'),
  ];

  const seen = new Set<string>();
  const validDirs: string[] = [];

  for (const candidate of candidates) {
    try {
      const real = await fs.realpath(candidate);
      const stat = await fs.stat(real);
      if (stat.isDirectory() && !seen.has(real)) {
        seen.add(real);
        validDirs.push(real);
      }
    } catch {
      // Directory does not exist in this location
    }
  }

  return validDirs;
}

export async function getMembersCatalogue(): Promise<MemberProfileItem[]> {
  const rootDirs = await getMemberDirectories();
  const memberMap = new Map<string, MemberProfileItem>();

  for (const rootDir of rootDirs) {
    const rootOverrides =
      (await readJsonSafe<Record<string, RawMetaOverride>>(
        path.join(rootDir, 'members.json')
      )) ?? {};

    let entries;
    try {
      entries = await fs.readdir(rootDir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

      const folderName = entry.name;
      const memberDir = path.join(rootDir, folderName);

      let files;
      try {
        files = await fs.readdir(memberDir, { withFileTypes: true });
      } catch {
        continue;
      }

      const imageFiles: MemberImageItem[] = [];
      for (const file of files) {
        if (!file.isFile() || file.name.startsWith('.')) continue;
        const ext = path.extname(file.name).toLowerCase();
        if (!IMAGE_EXTENSIONS.has(ext)) continue;

        try {
          const stat = await fs.stat(path.join(memberDir, file.name));
          const mtime = Math.floor(stat.mtimeMs);
          imageFiles.push({
            filename: file.name,
            url: `/lab-members/media/${encodeURIComponent(
              folderName
            )}/${encodeURIComponent(file.name)}?v=${mtime}`,
            updatedAt: mtime,
          });
        } catch {
          // Skip unreadable file
        }
      }

      imageFiles.sort((a, b) =>
        a.filename.localeCompare(b.filename, undefined, {
          numeric: true,
          sensitivity: 'base',
        })
      );

      if (imageFiles.length === 0) continue;

      const folderMeta =
        (await readJsonSafe<RawMetaOverride>(
          path.join(memberDir, 'profile.json')
        )) ??
        (await readJsonSafe<RawMetaOverride>(
          path.join(memberDir, 'info.json')
        )) ??
        (await readJsonSafe<RawMetaOverride>(
          path.join(memberDir, 'meta.json')
        ));

      const rootMeta =
        rootOverrides[folderName] ??
        rootOverrides[folderName.toLowerCase()] ??
        undefined;

      const { parsedName, parsedTitle } = parseFolderNameAndTitle(folderName);
      const rosterMatch = resolveDirectoryEntry(parsedName);

      const name =
        folderMeta?.name?.trim() ||
        rootMeta?.name?.trim() ||
        rosterMatch?.name ||
        parsedName;

      const title =
        folderMeta?.title?.trim() ||
        folderMeta?.role?.trim() ||
        rootMeta?.title?.trim() ||
        rootMeta?.role?.trim() ||
        parsedTitle ||
        rosterMatch?.title ||
        'Robotics Lab Member';

      const explicitOrder =
        typeof folderMeta?.order === 'number'
          ? folderMeta.order
          : typeof rootMeta?.order === 'number'
          ? rootMeta.order
          : undefined;

      const order =
        explicitOrder ?? getTitlePriority(title, rosterMatch?.priority ?? 5);

      const existing = memberMap.get(folderName);
      if (existing) {
        const seenFiles = new Set(existing.images.map((img) => img.filename));
        for (const img of imageFiles) {
          if (!seenFiles.has(img.filename)) {
            existing.images.push(img);
          }
        }
      } else {
        memberMap.set(folderName, {
          id: normalizeKey(folderName) || folderName,
          folderName,
          name,
          title,
          order,
          images: imageFiles,
        });
      }
    }
  }

  return Array.from(memberMap.values()).sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

export async function resolveMemberImageFile(
  segments: string[]
): Promise<{ filePath: string; contentType: string } | null> {
  if (segments.length < 2) return null;

  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('\0') ||
      segment.includes('/') ||
      segment.includes('\\')
    ) {
      return null;
    }
  }

  const ext = path.extname(segments[segments.length - 1]).toLowerCase();
  const contentType = MIME_TYPES[ext];
  if (!contentType) return null;

  const rootDirs = await getMemberDirectories();

  for (const rootDir of rootDirs) {
    const candidate = path.resolve(rootDir, ...segments);
    if (!candidate.startsWith(rootDir + path.sep)) continue;

    try {
      const real = await fs.realpath(candidate);
      if (!real.startsWith(rootDir + path.sep)) continue;
      const stat = await fs.stat(real);
      if (stat.isFile()) {
        return { filePath: real, contentType };
      }
    } catch {
      // Try next rootDir
    }
  }

  return null;
}

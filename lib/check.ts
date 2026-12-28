// Sharing checks for the link maker: can the app read the class folder,
// and is the root folder closed to the public?

import { DriveError, folderFromLink, getFolder, listFolder, type DriveOptions } from './drive.ts';
import { groupSessions } from './parse.ts';

type Access = Pick<DriveOptions, 'apiKey' | 'fetch'>;

export type ClassCheck =
  | { status: 'ok'; id: string; resourceKey?: string; name: string; fileCount: number }
  | { status: 'bad_link' | 'not_shared' | 'failed' };

export type RootCheck = 'bad_link' | 'same_as_class' | 'public' | 'locked' | 'failed';

// Drive answers 404 to an API key for a folder that is not link-shared.
function isHidden(e: unknown): boolean {
  return e instanceof DriveError && e.kind === 'not_found';
}

export async function checkClass(link: string, access: Access): Promise<ClassCheck> {
  const folder = folderFromLink(link);
  if (!folder) return { status: 'bad_link' };
  const opts = { ...access, resourceKey: folder.resourceKey };
  try {
    const [info, files] = await Promise.all([getFolder(folder.id, opts), listFolder(folder.id, opts)]);
    // Counted the way students see it: subfolders are left out.
    const fileCount = groupSessions(files).reduce((n, s) => n + s.files.length, 0);
    return { status: 'ok', ...folder, name: info.name, fileCount };
  } catch (e) {
    return { status: isHidden(e) ? 'not_shared' : 'failed' };
  }
}

// The root is optional: a blank field gives undefined.
export async function checkRoot(link: string, classLink: string, access: Access): Promise<RootCheck | undefined> {
  if (!link.trim()) return undefined;
  const root = folderFromLink(link);
  if (!root) return 'bad_link';
  // Otherwise the teacher would be told to close the class folder itself.
  if (root.id === folderFromLink(classLink)?.id) return 'same_as_class';
  try {
    await getFolder(root.id, { ...access, resourceKey: root.resourceKey });
    return 'public';
  } catch (e) {
    return isHidden(e) ? 'locked' : 'failed';
  }
}

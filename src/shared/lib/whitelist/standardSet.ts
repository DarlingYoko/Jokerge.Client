import {
  FileListBaseEntity,
  FileListFolderBaseEntity,
  ProfileFolderBaseEntity,
  StandardWhitelistEntity,
} from '@/shared/api/contracts';

interface WhitelistEntries {
  folders: FileListFolderBaseEntity[];
  files: FileListBaseEntity[];
}

/** The entries to add to a profile: the offered set without the ones the admin unticked. */
export const pickEntries = (
  profileName: string,
  { folders, files }: StandardWhitelistEntity,
  skipped: ReadonlySet<string>,
): WhitelistEntries => ({
  folders: folders.filter((path) => !skipped.has(path)).map((path) => ({ profileName, path })),
  files: files
    .filter((directory) => !skipped.has(directory))
    .map((directory) => ({ profileName, directory })),
});

/** True when all mod settings are whitelisted, so the launcher never updates or repairs them. */
export const hasWholeConfig = (folders?: ProfileFolderBaseEntity[]): boolean =>
  (folders ?? []).some(({ path }) => /^[\\/]?game data[\\/][^\\/]+[\\/]config[\\/]?$/i.test(path));

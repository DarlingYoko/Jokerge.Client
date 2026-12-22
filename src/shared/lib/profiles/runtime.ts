import {
  GameLoaderOption,
  GameLoaderType,
  JavaVersionBaseEntity,
  ProfileExtendedBaseEntity,
  ProfileRuntimeChange,
} from '@/shared/api/contracts';

type RuntimeProfile = Pick<ProfileExtendedBaseEntity, 'loaderVersion' | 'javaName'>;

/** What to save before downloading the client; null when the profile already has the picked values. */
export const getRuntimeChange = (
  profile: RuntimeProfile,
  picked: ProfileRuntimeChange,
): ProfileRuntimeChange | null => {
  const change: ProfileRuntimeChange = {};

  if (picked.loaderVersion && picked.loaderVersion !== profile.loaderVersion) {
    change.loaderVersion = picked.loaderVersion;
  }

  // An empty name means the game's default Java, which the profile stores as null.
  if (picked.javaName !== undefined && picked.javaName !== (profile.javaName ?? '')) {
    change.javaName = picked.javaName;
  }

  return Object.keys(change).length > 0 ? change : null;
};

/** True when the chosen loader version is not the installed one yet, e.g. after a failed download. */
export const isLoaderPending = ({
  launchVersion,
  loaderVersion,
}: Pick<ProfileExtendedBaseEntity, 'launchVersion' | 'loaderVersion'>): boolean => {
  // Until the first download the profile keeps a bare version ("0.19.4") instead of an installed name.
  if (!loaderVersion || !/forge|fabric|quilt|liteloader/i.test(launchVersion ?? '')) return false;

  // Old Forge builds glue the version to the name: "1.7.10-Forge10.13.4.1614-1.7.10".
  const installed = launchVersion.replace(/forge(?=\d)/i, 'forge-');

  return !`-${installed}-`.includes(`-${loaderVersion}-`);
};

/** Loader name for the version list; undefined for vanilla, which has no loader versions. */
export const getLoaderOption = (loader: GameLoaderType): GameLoaderOption | undefined => {
  if (loader === GameLoaderType.VANILLA) return undefined;

  return GameLoaderOption[GameLoaderType[loader] as keyof typeof GameLoaderOption];
};

export const getJavaLabel = (java: JavaVersionBaseEntity): string =>
  java.isCustom ? java.name : `Java ${java.majorVersion}`;

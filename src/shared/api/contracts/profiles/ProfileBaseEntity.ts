import { EntityState } from '@/shared/enums';
import { PlayerBaseEntity } from '@/shared/api/contracts';

export type ProfileBaseEntity = {
  name: string;
  displayName: string;
  loader: number;
  priority: number;
  createDate: string;
  description: string;
  gameVersion: string;
  launchVersion: string;
  jvmArguments: string;
  iconBase64: string;
  state: number;
  discordName?: string | null;
  discordImage?: string | null;
};

export type ProfileExtendedBaseEntity = {
  recommendedRam: number;
  javaPath: string;
  profileName: string;
  displayName: string;
  minecraftVersion: string;
  clientVersion: string;
  launchVersion: string;
  loaderVersion?: string | null;
  javaName?: string | null;
  iconBase64: string;
  priority: number;
  background: string;
  description: string;
  arguments: string;
  jvmArguments: string;
  gameArguments: string;
  hasUpdate: boolean;
  isEnabled: boolean;
  state: EntityState;
  loader: number;
  files: ProfileFileBaseEntity[];
  whiteListFiles: ProfileFileBaseEntity[];
  whiteListFolders: ProfileFolderBaseEntity[];
  usersWhiteList: PlayerBaseEntity[];
  discordName?: string | null;
  discordImage?: string | null;
};

export type ProfileFileBaseEntity = {
  name: string;
  directory: string;
  size: number;
  hash: string;
};

export type JavaVersionBaseEntity = {
  name: string;
  version: string;
  majorVersion: number;
  isCustom: boolean;
  platforms: string[];
};

// Omitted fields keep their current value; an empty javaName selects the game's default Java.
export type ProfileRuntimeChange = {
  loaderVersion?: string;
  javaName?: string;
};

export type ProfileFolderBaseEntity = {
  path: string;
};

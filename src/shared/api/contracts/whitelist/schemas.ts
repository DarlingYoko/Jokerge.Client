export type FileListBaseEntity = {
  profileName: string;
  directory: string;
};

export type FileListFolderBaseEntity = {
  profileName: string;
  path: string;
};

// Записи стандартного набора, которых ещё нет в профиле
export type StandardWhitelistEntity = {
  folders: string[];
  files: string[];
};

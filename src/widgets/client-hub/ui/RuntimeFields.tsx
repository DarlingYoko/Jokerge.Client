import React from 'react';

import { RuntimeCombobox, RuntimeOption } from './RuntimeCombobox';

import {
  GameLoaderOption,
  JavaVersionBaseEntity,
  ProfileExtendedBaseEntity,
  ProfileRuntimeChange,
} from '@/shared/api/contracts';
import { useGetGameVersions, useGetJavaVersions } from '@/shared/hooks';
import { getJavaLabel, getLoaderOption, isLoaderPending } from '@/shared/lib/profiles/runtime';

interface RuntimeFieldsProps {
  profile: ProfileExtendedBaseEntity;
  picked: ProfileRuntimeChange;
  disabled?: boolean;
  onPick: (picked: ProfileRuntimeChange) => void;
}

const DEFAULT_JAVA: RuntimeOption = {
  value: '',
  label: 'По умолчанию',
  description: 'Подходящая для версии игры',
};

const toJavaOption = (java: JavaVersionBaseEntity): RuntimeOption => ({
  value: java.name,
  label: getJavaLabel(java),
  // Players on platforms without the build silently get the default Java, so show which ones have it.
  description: [java.version, java.isCustom && java.platforms.join(', ')]
    .filter(Boolean)
    .join(' · '),
});

const getLoaderHint = (isError: boolean, isPending: boolean, launchVersion: string) => {
  if (isError) return 'Не удалось получить список версий';
  if (isPending)
    return `Сейчас установлена ${launchVersion}. Загрузите клиент, чтобы сменить версию`;
  return undefined;
};

export function RuntimeFields({ profile, picked, disabled, onPick }: RuntimeFieldsProps) {
  const loader = getLoaderOption(profile.loader);
  const loaderVersions = useGetGameVersions(
    {
      gameLoader: loader ?? GameLoaderOption.VANILLA,
      minecraftVersion: profile.clientVersion,
    },
    { enabled: loader !== undefined },
  );
  const javaVersions = useGetJavaVersions();

  return (
    <>
      {loader && (
        <RuntimeCombobox
          label={`Версия ${loader}`}
          value={picked.loaderVersion ?? profile.loaderVersion ?? ''}
          options={(loaderVersions.data ?? []).map((version) => ({
            value: version,
            label: version,
          }))}
          placeholder={loaderVersions.isLoading ? 'Загрузка...' : 'Выберите версию'}
          hint={getLoaderHint(
            loaderVersions.isError,
            isLoaderPending(profile),
            profile.launchVersion,
          )}
          disabled={disabled || loaderVersions.isLoading}
          onChange={(loaderVersion) => onPick({ ...picked, loaderVersion })}
        />
      )}
      <RuntimeCombobox
        label="Версия Java"
        value={picked.javaName ?? profile.javaName ?? ''}
        options={[DEFAULT_JAVA, ...(javaVersions.data ?? []).map(toJavaOption)]}
        placeholder={DEFAULT_JAVA.label}
        hint={javaVersions.isError ? 'Не удалось получить список Java' : undefined}
        disabled={disabled}
        onChange={(javaName) => onPick({ ...picked, javaName })}
      />
    </>
  );
}

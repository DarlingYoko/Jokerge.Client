import { useEffect } from 'react';
import { AxiosResponse, isAxiosError as isAxiosErrorBase } from 'axios';
import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { useProfileCardStore } from '@/shared/store/profileCardStore';
import {
  ProfileBaseEntity,
  TAddPlayerToProfileRequest,
  TDeleteProfileRequest,
  TDeleteProfilesRequest,
  TGameVersionsRequest,
  TGameVersionsResponse,
  TGetProfileRequest,
  TPostLoadProfileModByUrlRequest,
  TPostLoadProfileModRequest,
  TPostProfilesRequest,
  TPutProfileRequest,
  TPutProfileRuntimeRequest,
  TRemoveProfileModRequest,
} from '@/shared/api/contracts';
import { profileService } from '@/shared/services/ProfileService';
import { isAxiosError } from '@/shared/lib/utils';
import { modsKeys } from '@/shared/hooks/useMods';
import { EntityState } from '@/shared/enums';

export const profileKeys = {
  all: ['profiles'] as const,
  creating: () => [...profileKeys.all, 'creating'] as const,
  reading: () => [...profileKeys.all, 'reading'] as const,
  editing: () => [...profileKeys.all, 'editing'] as const,
  changingRuntime: () => [...profileKeys.all, 'changingRuntime'] as const,
  deleting: () => [...profileKeys.all, 'deleting'] as const,
  deletingAll: () => [...profileKeys.all, 'deletingAll'] as const,
  deletingPlayers: () => [...profileKeys.all, 'deletingPlayers'] as const,
  addingPlayers: () => [...profileKeys.all, 'addingPlayers'] as const,
  addingMods: () => [...profileKeys.all, 'addingMods'] as const,
  addingModsByUrl: () => [...profileKeys.all, 'addingModsByUrl'] as const,

  entities: () => [...profileKeys.all, 'entities'] as const,
  detail: (name: string) => [...profileKeys.entities(), 'detail', name] as const,

  javaVerison: () => [...profileKeys.all, 'javaVerison'] as const,
  gameVersions: (version: string) => [...profileKeys.entities(), version, 'versions'] as const,
};

export const useProfiles = () => {
  return useQuery({
    queryKey: profileKeys.all,
    queryFn: () => profileService.getProfiles(),
    select: (data) => data.data.data,
  });
};

// Cached by profile name so revisiting a profile page (back/forward nav, tab switches) is instant
// instead of re-fetching from scratch every time — this used to be a useMutation fired from a mount
// effect, which meant no caching at all and a blank page on every navigation.
export const useProfile = (params?: TGetProfileRequest) => {
  const { setState } = useProfileCardStore();
  const route = useRouter();

  const query = useQuery({
    queryKey: profileKeys.detail(params?.ProfileName ?? ''),
    queryFn: () => profileService.getProfile(params!),
    enabled: !!params,
  });

  useEffect(() => {
    if (query.data) {
      setState(query.data.data.data.state);
    }
  }, [query.data, setState]);

  useEffect(() => {
    if (query.error) {
      isAxiosError({ toast, error: query.error });

      if (isAxiosErrorBase(query.error) && query.error.response?.status === 404) {
        route.push('/dashboard/profiles');
      }
    }
  }, [query.error, route]);

  return query;
};

export const useCurrentProfile = () => {
  return useQuery<ProfileBaseEntity>({
    queryKey: profileKeys.reading(),
  });
};

export const useCreateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.creating(),
    mutationFn: (data: TPostProfilesRequest) => profileService.createProfile(data),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      toast.success('Успешно', {
        description: `Профиль "${data.data.data.name}" успешно создан`,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useLoadProfileMods = () => {
  const queryClient = useQueryClient();
  const { setState: setProfileCardState } = useProfileCardStore();

  return useMutation({
    mutationKey: profileKeys.addingMods(),
    mutationFn: (data: TPostLoadProfileModRequest) => profileService.loadProfileMod(data),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: modsKeys.all });
      setProfileCardState(EntityState.ENTITY_STATE_NEED_COMPILE);
      toast.success('Успешно', {
        description: 'Мод успешно загружен',
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useLoadProfileModsByUrl = () => {
  const queryClient = useQueryClient();
  const { setState: setProfileCardState } = useProfileCardStore();

  return useMutation({
    mutationKey: profileKeys.addingModsByUrl(),
    mutationFn: (data: TPostLoadProfileModByUrlRequest) =>
      profileService.loadProfileModByLink(data),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: modsKeys.all });
      setProfileCardState(EntityState.ENTITY_STATE_NEED_COMPILE);
      toast.success('Успешно', {
        description: 'Мод успешно загружен',
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useRemoveProfileMod = () => {
  const queryClient = useQueryClient();
  const { setState: setProfileCardState } = useProfileCardStore();

  return useMutation({
    mutationKey: profileKeys.addingMods(),
    mutationFn: (data: TRemoveProfileModRequest) => profileService.removeProfileMod(data),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: modsKeys.all });
      setProfileCardState(EntityState.ENTITY_STATE_NEED_COMPILE);
      toast.success('Успешно', {
        description: 'Мод успешно удален',
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useEditProfile = () => {
  const { setState: setProfileCardState } = useProfileCardStore();

  return useMutation({
    mutationKey: profileKeys.editing(),
    mutationFn: (data: TPutProfileRequest) => profileService.editProfile(data),
    onSuccess: (data) => {
      setProfileCardState(EntityState.ENTITY_STATE_NEED_COMPILE);
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useDeleteProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.deleting(),
    mutationFn: (body: TDeleteProfileRequest) => profileService.deleteProfile(body),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      await queryClient.setQueryData(profileKeys.reading(), () => null);
    },
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useDeleteProfiles = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.deletingAll(),
    mutationFn: (body: TDeleteProfilesRequest) => profileService.deleteProfiles(body),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

// The profile name stays in the signature for callers; the request body carries it.
export const useAddProfilePlayers = (_profileName?: string) => {
  return useMutation({
    mutationKey: profileKeys.addingPlayers(),
    mutationFn: (body: TAddPlayerToProfileRequest) => profileService.addPlayer(body),
    // The players list is updated in place (gamePlayerStore); refetching the profile would rebuild
    // its whole file list on the server for every added player.
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useDeleteProfilePlayers = ({ profileName }: { profileName: string }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.deletingPlayers(),
    mutationFn: ({ playerUuid }: { playerUuid: string }) =>
      profileService.deletePlayer({ profileName, playerUuid }),
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useGetGameVersions = (
  body: TGameVersionsRequest,
  options?: Partial<
    UseQueryOptions<AxiosResponse<TGameVersionsResponse>, Error, TGameVersionsResponse['data']>
  >,
): UseQueryResult<TGameVersionsResponse['data']> => {
  return useQuery({
    queryKey: [profileKeys.gameVersions(body.minecraftVersion), { gameLoader: body.gameLoader }],
    queryFn: async () => await profileService.getGameVersions(body),
    select: (data) => data.data.data,
    ...options,
  });
};

export const useChangeProfileRuntime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.changingRuntime(),
    mutationFn: (data: TPutProfileRuntimeRequest) => profileService.changeRuntime(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useGetJavaVersions = () => {
  return useQuery({
    queryKey: profileKeys.javaVerison(),
    queryFn: () => profileService.getJavaVersions(),
    select: (data) => data.data.data,
  });
};

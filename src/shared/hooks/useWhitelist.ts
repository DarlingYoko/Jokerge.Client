import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  TDeleteWhitelistFileRequest,
  TDeleteWhitelistFolderRequest,
  TPostStandardWhitelistRequest,
  TPostWhitelistFileRequest,
  TPostWhitelistFolderRequest,
} from '@/shared/api/contracts';
import { profileKeys } from '@/shared/hooks/useProfiles';
import { whitelistService } from '@/shared/services/WhitelistService';
import { isAxiosError } from '@/shared/lib/isAxiosError/isAxiosError';

export const whitelistKeys = {
  addingFilesWhitelist: ['adding-files-whitelist'] as const,
  deleteFilesWhitelist: ['delete-files-whitelist'] as const,
  addingFoldersWhitelist: ['adding-folders-whitelist'] as const,
  deleteFoldersWhitelist: ['delete-folders-whitelist'] as const,
  addingStandardWhitelist: ['adding-standard-whitelist'] as const,
  // Not under the profile's own key: that query is loaded for the whole page.
  standardWhitelist: (profileName: string) => ['standard-whitelist', profileName] as const,
};

export const useAddingFilesWhitelist = () => {
  return useMutation({
    mutationKey: whitelistKeys.addingFilesWhitelist,
    mutationFn: (data: TPostWhitelistFileRequest) => whitelistService.appendFiles(data),
    onSuccess: (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
      window.location.reload();
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useDeleteFilesWhitelist = () => {
  return useMutation({
    mutationKey: whitelistKeys.deleteFilesWhitelist,
    mutationFn: (body: TDeleteWhitelistFileRequest) => whitelistService.deleteFiles(body),
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
      window.location.reload();
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useAddingFolderWhitelist = () => {
  return useMutation({
    mutationKey: whitelistKeys.addingFoldersWhitelist,
    mutationFn: (data: TPostWhitelistFolderRequest) => whitelistService.appendFolder(data),
    onSuccess: (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
      window.location.reload();
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useDeleteFolderWhitelist = () => {
  return useMutation({
    mutationKey: whitelistKeys.deleteFoldersWhitelist,
    mutationFn: (body: TDeleteWhitelistFolderRequest) => whitelistService.deleteFolder(body),
    onSuccess: async (data) => {
      toast.success('Успешно', {
        description: data.data.message,
      });
      window.location.reload();
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
  });
};

export const useStandardWhitelist = (profileName: string, enabled: boolean) => {
  return useQuery({
    queryKey: whitelistKeys.standardWhitelist(profileName),
    queryFn: () => whitelistService.getStandard(profileName),
    select: (data) => data.data.data,
    enabled,
    // The profile's list may have changed since the dialog was last open.
    gcTime: 0,
    staleTime: 0,
  });
};

export const useAddingStandardWhitelist = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: whitelistKeys.addingStandardWhitelist,
    mutationFn: (data: TPostStandardWhitelistRequest) => whitelistService.appendStandard(data),
    onSuccess: (_, { folders, files }) => {
      toast.success('Успешно', {
        description: `Добавлено в белый список: папок — ${folders.length}, файлов — ${files.length}. Подействует при следующем запуске игры через лаунчер`,
      });
    },
    onError: (error) => {
      isAxiosError({ toast, error });
    },
    // Folders may have been saved even if adding the files failed.
    onSettled: () => queryClient.invalidateQueries({ queryKey: profileKeys.all }),
  });
};

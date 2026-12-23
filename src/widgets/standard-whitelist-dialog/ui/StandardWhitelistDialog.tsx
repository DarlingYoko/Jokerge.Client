'use client';

import React, { useState } from 'react';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { ListChecks } from 'lucide-react';

import { EntryList } from './EntryList';

import { ProfileExtendedBaseEntity } from '@/shared/api/contracts';
import { useAddingStandardWhitelist, useStandardWhitelist } from '@/shared/hooks';
import { hasWholeConfig, pickEntries } from '@/shared/lib/whitelist/standardSet';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog';

interface StandardWhitelistDialogProps {
  profile: ProfileExtendedBaseEntity;
}

export function StandardWhitelistDialog({ profile }: StandardWhitelistDialogProps) {
  const [open, setOpen] = useState(false);
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());

  const { data: missing, isError } = useStandardWhitelist(profile.profileName, open);
  const { mutate, isPending } = useAddingStandardWhitelist();

  const picked = missing && pickEntries(profile.profileName, missing, skipped);
  const count = picked ? picked.folders.length + picked.files.length : 0;
  const isComplete = missing && missing.folders.length + missing.files.length === 0;

  const onOpenChange = (value: boolean) => {
    setOpen(value);
    setSkipped(new Set());
  };

  const onToggle = (entry: string) => {
    setSkipped((prev) => {
      const next = new Set(prev);
      if (!next.delete(entry)) next.add(entry);
      return next;
    });
  };

  const onSubmit = () => {
    if (picked) mutate(picked, { onSuccess: () => onOpenChange(false) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-fit gap-2">
          <ListChecks width={16} height={16} />
          Стандартный набор
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] max-h-[calc(100vh-theme(spacing.16))] flex flex-col">
        <DialogHeader>
          <DialogTitle>Стандартный набор «Белого списка»</DialogTitle>
          <DialogDescription>
            Личные файлы игрока, которые есть в большинстве сборок. Показаны только записи, которых
            в профиле ещё нет. Если нужного мода в сборке нет, запись просто не сработает.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-y-4 overflow-y-auto pr-2">
          {hasWholeConfig(profile.whiteListFolders) && (
            <Alert>
              <ExclamationTriangleIcon className="h-4 w-4" />
              <AlertTitle>В белом списке вся папка config</AlertTitle>
              <AlertDescription>
                Поэтому лаунчер не обновляет и не чинит настройки модов у игроков. После добавления
                набора её можно удалить на вкладке «Папки».
              </AlertDescription>
            </Alert>
          )}

          {isError && (
            <p className="text-sm text-destructive">Не удалось получить стандартный набор</p>
          )}
          {!missing && !isError && <p className="text-sm text-muted-foreground">Загрузка...</p>}
          {isComplete && (
            <p className="text-sm text-muted-foreground">Весь набор уже есть в белом списке.</p>
          )}

          {missing && !isComplete && (
            <>
              <p className="text-sm text-muted-foreground">
                Файлы из белого списка лаунчер не обновляет, если они уже есть у игрока. Снимите
                галочку с того, что хотите обновлять сами, например с resourcepacks.
              </p>
              <EntryList
                title="Папки"
                entries={missing.folders}
                skipped={skipped}
                onToggle={onToggle}
              />
              <EntryList
                title="Файлы"
                entries={missing.files}
                skipped={skipped}
                onToggle={onToggle}
              />
            </>
          )}
        </div>

        <DialogFooter>
          <Button onClick={onSubmit} disabled={count === 0 || isPending}>
            Добавить ({count})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

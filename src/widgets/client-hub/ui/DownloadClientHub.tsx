'use client';

import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Ubuntu_Mono } from 'next/font/google';
import { ArrowBigDownDash, Package2Icon } from 'lucide-react';

import { useConnectionHub } from '../lib/useConnectionHub';

import { RuntimeFields } from './RuntimeFields';

import { ProfileExtendedBaseEntity, ProfileRuntimeChange } from '@/shared/api/contracts';
import { useChangeProfileRuntime } from '@/shared/hooks';
import { getRuntimeChange } from '@/shared/lib/profiles/runtime';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Progress } from '@/shared/ui/progress';
import { Textarea } from '@/shared/ui/textarea';
import { Icons } from '@/shared/ui/icons';

interface DownloadClientHubProps {
  profile?: ProfileExtendedBaseEntity;
  isLoading?: boolean;
}

const ubuntuMono = Ubuntu_Mono({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: '400',
});

export function DownloadClientHub(props: DownloadClientHubProps) {
  const { profile } = props;
  const [picked, setPicked] = useState<ProfileRuntimeChange>({});
  const { mutateAsync: changeRuntime, isPending: isChangingRuntime } = useChangeProfileRuntime();

  const {
    onDownloadDistributive,
    onBuildDistributive,
    isDisable,
    isPacked,
    isConnected,
    percentStage,
    percentAllStages,
    logs,
  } = useConnectionHub(props);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    const change = getRuntimeChange(profile, picked);

    if (change) {
      try {
        await changeRuntime({ profileName: profile.profileName, ...change });
      } catch {
        // The mutation has already shown the reason; downloading would install the old versions.
        return;
      }
      setPicked({});
    }

    onDownloadDistributive();
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <>
      <div className="flex flex-col gap-y-4">
        <h5 className="flex items-center gap-x-3 text-xl font-bold">
          Управление
          {!isConnected && <sup className="text-xs text-gray-400">Подключение к консоли...</sup>}
        </h5>
        <div
          className="grid grid-rows-3 grid-cols-1 xl:grid-rows-2 xl:grid-cols-2 min-[1920px]:grid-cols-[400px_400px_1fr] min-[1920px]:grid-rows-1 gap-6">
          <form onSubmit={onSubmit}>
            <div className="flex flex-col h-full rounded-lg border bg-card text-card-foreground shadow-sm p-6 gap-3">
              <div className="flex flex-col gap-y-1">
                <h6 className="text-xl font-bold">Шаг первый</h6>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Необходимо загрузить клиент
                </p>
              </div>

              {profile && (
                <RuntimeFields
                  profile={profile}
                  picked={picked}
                  disabled={isDisable || isChangingRuntime}
                  onPick={setPicked}
                />
              )}
              <div className="flex gap-x-2 mt-auto">
                <Button
                  className="w-fit font-semibold"
                  disabled={
                    !isConnected ||
                    isDisable ||
                    isChangingRuntime ||
                    !props.profile ||
                    !props.profile.hasUpdate
                  }
                >
                  {(isDisable || isChangingRuntime) && <Icons.spinner className="mr-2 h-4 w-4 animate-spin"/>}
                  <ArrowBigDownDash width={16} height={16} className="mr-2"/>
                  Загрузить
                </Button>
              </div>
            </div>
          </form>

          <div className="flex flex-col rounded-lg text-card-foreground shadow-sm relative ">
            <div
              className="flex flex-col rounded-lg border bg-card text-card-foreground shadow-sm justify-between p-6 gap-3 h-full">
              <div className="flex flex-col gap-y-1">
                <h6 className="text-xl font-bold">Шаг второй</h6>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Необходимо собрать профиль
                </p>
              </div>

              <Button
                className="w-fit"
                onClick={onBuildDistributive}
                disabled={!isConnected || isDisable || !props.profile || !props.profile.hasUpdate}
              >
                {isDisable && <Icons.spinner className="mr-2 h-4 w-4 animate-spin"/>}
                <Package2Icon width={16} height={16} className="mr-2"/>
                Собрать
              </Button>
            </div>

            {/*{props.profile && props.profile.state === EntityState.ENTITY_STATE_LOADING && (*/}
            {/*  <div className="absolute w-full z-[10] flex items-center justify-center mt-12">*/}
            {/*    <Card className="p-3 w-[80%]">*/}
            {/*      <CardHeader className="font-bold text-xl">*/}
            {/*        <div className="flex items-center gap3">*/}
            {/*          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />*/}
            {/*          <span>Сборка недоступна</span>*/}
            {/*        </div>*/}
            {/*      </CardHeader>*/}
            {/*      <CardContent className="content text-gray-700 dark:text-gray-300">*/}
            {/*        Во время загрузки сборка недоступна*/}
            {/*      </CardContent>*/}
            {/*    </Card>*/}
            {/*  </div>*/}
            {/*)}*/}
          </div>

          <div className="flex flex-col gap-y-4 col-span-1 xl:col-span-2 min-[1920px]:col-span-1">
            <Textarea
              ref={textareaRef}
              value={logs ? logs.join('\n') : ''}
              className={cn('h-80 max-h-80 font-sans', ubuntuMono.variable)}
              readOnly
            />
          </div>
        </div>

        {Boolean(isDisable) && Boolean(isPacked) && (
          <div className="grid gap-y-4">
            <div>
              <div className="flex flex-col">
                <div className="flex flex-col gap-y-2">
                  <div className="flex justify-between">
                    <span>{percentStage}%</span>
                    <span>Общий прогресс: {percentAllStages}%</span>
                  </div>
                  <div className="relative">
                    <Progress className="h-2 absolute opacity-70" value={percentStage}/>
                    <Progress className="h-2 absolute opacity-50" value={percentAllStages}/>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

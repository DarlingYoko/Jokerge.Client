import { describe, expect, it } from 'vitest';

import { getJavaLabel, getLoaderOption, getRuntimeChange, isLoaderPending } from './runtime';

import { GameLoaderOption, GameLoaderType } from '@/shared/api/contracts';

describe('getRuntimeChange', () => {
  const profile = { loaderVersion: '0.16.5', javaName: null };

  it('is null when nothing was picked or the same values were picked again', () => {
    expect(getRuntimeChange(profile, {})).toBeNull();
    expect(getRuntimeChange(profile, { loaderVersion: '0.16.5', javaName: '' })).toBeNull();
  });

  it('sends only what changed', () => {
    expect(getRuntimeChange(profile, { loaderVersion: '0.16.9' })).toEqual({
      loaderVersion: '0.16.9',
    });
    expect(getRuntimeChange(profile, { javaName: 'graalvm-21' })).toEqual({
      javaName: 'graalvm-21',
    });
  });

  it('sends an empty name to return to the default Java', () => {
    expect(getRuntimeChange({ ...profile, javaName: 'graalvm-21' }, { javaName: '' })).toEqual({
      javaName: '',
    });
  });
});

describe('isLoaderPending', () => {
  it.each([
    ['fabric-loader-0.16.5-1.21.1', '0.16.5'],
    ['1.20.1-forge-47.4.29', '47.4.29'],
    ['1.7.10-Forge10.13.4.1614-1.7.10', '10.13.4.1614'],
    ['neoforge-21.1.268', '21.1.268'],
    ['quilt-loader-0.20.0-beta.9-1.21.1', '0.20.0-beta.9'],
  ])('%s has %s installed', (launchVersion, loaderVersion) => {
    expect(isLoaderPending({ launchVersion, loaderVersion })).toBe(false);
  });

  it('is true when another version is chosen, even with a common prefix', () => {
    expect(
      isLoaderPending({ launchVersion: 'fabric-loader-0.16.10-1.21.1', loaderVersion: '0.16.1' }),
    ).toBe(true);
  });

  it('is false before the first download, when nothing is installed', () => {
    expect(isLoaderPending({ launchVersion: '0.19.4', loaderVersion: '0.20.0' })).toBe(false);
    expect(isLoaderPending({ launchVersion: '0.20.0-beta.9', loaderVersion: '0.20.0' })).toBe(
      false,
    );
  });

  it('is false for profiles without a loader', () => {
    expect(isLoaderPending({ launchVersion: '1.21.1', loaderVersion: null })).toBe(false);
  });
});

describe('getLoaderOption', () => {
  it('maps the stored loader number to the version list name', () => {
    expect(getLoaderOption(GameLoaderType.NEOFORGE)).toBe(GameLoaderOption.NEOFORGE);
  });

  it('has nothing to pick for vanilla', () => {
    expect(getLoaderOption(GameLoaderType.VANILLA)).toBeUndefined();
  });
});

describe('getJavaLabel', () => {
  it('names Mojang builds by version and own builds by folder', () => {
    const java = { version: '21.0.5', majorVersion: 21, platforms: [] };

    expect(getJavaLabel({ ...java, name: 'java-runtime-delta', isCustom: false })).toBe('Java 21');
    expect(getJavaLabel({ ...java, name: 'graalvm-21', isCustom: true })).toBe('graalvm-21');
  });
});

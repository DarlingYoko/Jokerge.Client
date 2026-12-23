import { describe, expect, it } from 'vitest';

import { hasWholeConfig, pickEntries } from './standardSet';

describe('pickEntries', () => {
  const missing = {
    folders: ['game data/Waffle/saves', 'game data/Waffle/resourcepacks'],
    files: ['game data/Waffle/options.txt'],
  };

  it('takes the whole set when nothing is unticked', () => {
    expect(pickEntries('Waffle', missing, new Set())).toEqual({
      folders: [
        { profileName: 'Waffle', path: 'game data/Waffle/saves' },
        { profileName: 'Waffle', path: 'game data/Waffle/resourcepacks' },
      ],
      files: [{ profileName: 'Waffle', directory: 'game data/Waffle/options.txt' }],
    });
  });

  it('leaves out unticked entries', () => {
    const skipped = new Set(['game data/Waffle/resourcepacks', 'game data/Waffle/options.txt']);

    expect(pickEntries('Waffle', missing, skipped)).toEqual({
      folders: [{ profileName: 'Waffle', path: 'game data/Waffle/saves' }],
      files: [],
    });
  });
});

describe('hasWholeConfig', () => {
  it.each(['game data/Waffle/config', '/game data/Waffle/config/', 'game data\\Waffle\\config'])(
    'is true for %s',
    (path) => {
      expect(hasWholeConfig([{ path }])).toBe(true);
    },
  );

  it('is false when only parts of config are listed', () => {
    expect(
      hasWholeConfig([{ path: 'game data/Waffle/config/jei' }, { path: 'game data/Waffle/saves' }]),
    ).toBe(false);
  });

  it('is false for a profile without a list', () => {
    expect(hasWholeConfig(undefined)).toBe(false);
  });
});

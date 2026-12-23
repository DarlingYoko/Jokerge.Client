import React from 'react';

import { Checkbox } from '@/shared/ui/checkbox';

interface EntryListProps {
  title: string;
  entries: string[];
  skipped: ReadonlySet<string>;
  onToggle: (entry: string) => void;
}

export function EntryList({ title, entries, skipped, onToggle }: EntryListProps) {
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-y-2">
      <h4 className="text-sm font-semibold">
        {title} ({entries.length})
      </h4>
      <ul className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {entries.map((entry) => (
          <li key={entry}>
            <label className="flex items-center gap-x-2 text-sm cursor-pointer">
              <Checkbox checked={!skipped.has(entry)} onCheckedChange={() => onToggle(entry)} />
              <span className="break-all">{entry}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

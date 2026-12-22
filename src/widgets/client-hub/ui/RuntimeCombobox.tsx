import React, { useState } from 'react';
import { ChevronsUpDown } from 'lucide-react';

import { Button } from '@/shared/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/ui/command';
import { Label } from '@/shared/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';

export interface RuntimeOption {
  value: string;
  label: string;
  description?: string;
}

interface RuntimeComboboxProps {
  label: string;
  value: string;
  options: RuntimeOption[];
  placeholder: string;
  hint?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function RuntimeCombobox({
  label,
  value,
  options,
  placeholder,
  hint,
  disabled,
  onChange,
}: RuntimeComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <div className="flex flex-col gap-y-2">
      <Label>{label}</Label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-label={label}
            aria-expanded={isOpen}
            disabled={disabled}
            className="w-full flex justify-between items-center"
          >
            <span className="truncate grow mr-2 text-start">
              {(selected?.label ?? value) || placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <Command>
            <CommandInput placeholder="Поиск версий..." />
            <CommandList>
              <CommandEmpty>Версия не найдена</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={`${option.label} ${option.value}`}
                    onSelect={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                  >
                    <div className="flex flex-col gap-y-1">
                      <span className="font-bold">{option.label}</span>
                      {option.description && (
                        <span className="text-muted-foreground">{option.description}</span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

// story: e02s06
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '../components/tabs';
import type { TemplateId } from '../templates/build-template';

export interface TemplateOption {
  id: TemplateId;
  label: string;
}

export interface TemplatePickerProps {
  options: TemplateOption[];
  selected: TemplateId;
  onSelect: (id: TemplateId) => void;
}

export function TemplatePicker({
  options,
  selected,
  onSelect,
}: TemplatePickerProps): React.JSX.Element {
  return (
    <Tabs
      value={selected}
      onValueChange={(next) => onSelect(next as TemplateId)}
      variant="pill"
      className="w-full"
    >
      <TabsList className="w-full">
        {options.map((option) => (
          <TabsTrigger
            key={option.id}
            value={option.id}
            accessibilityLabel={`Template: ${option.id}`}
          >
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

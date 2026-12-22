// story: e02s06
import React from 'react';
import { Text } from 'react-native';
import { Card, CardContent } from '../components/card';

export interface SectionProps {
  title: string;
  children: React.ReactNode;
}

export function Section({ title, children }: SectionProps): React.JSX.Element {
  return (
    <Card variant="muted" size="compact" className="mt-6">
      <CardContent>
        <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
          {title.toUpperCase()}
        </Text>
        {children}
      </CardContent>
    </Card>
  );
}

// story: e02s06
import React from 'react';
import { View } from 'react-native';
import {
  Alert,
  AlertClose,
  AlertContent,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '../components/alert';

export interface InlineAlertMessage {
  title: string;
  message: string;
}

export interface InlineAlertProps {
  alert: InlineAlertMessage | null;
  onDismiss: () => void;
}

export function InlineAlert({ alert, onDismiss }: InlineAlertProps): React.JSX.Element | null {
  if (!alert) return null;

  return (
    <View className="mt-4">
      <Alert
        variant="destructive"
        open
        onOpenChange={(open) => {
          if (!open) onDismiss();
        }}
      >
        <AlertIcon />
        <AlertContent>
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
        </AlertContent>
        <AlertClose />
      </Alert>
    </View>
  );
}

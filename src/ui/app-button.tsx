// story: e02s06
import React from 'react';
import { Button, StatefulButton } from '../components/button';

export type AppButtonVariant = 'primary' | 'secondary';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

export function AppButton({
  title,
  onPress,
  accessibilityLabel,
  variant = 'secondary',
  loading = false,
  disabled = false,
}: AppButtonProps): React.JSX.Element {
  const isDisabled = disabled || loading;

  if (loading) {
    return (
      <StatefulButton
        variant={variant}
        size="lg"
        state="loading"
        loadingText={title}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: isDisabled }}
        onPress={onPress}
        disabled={isDisabled}
        className="self-stretch"
      >
        {title}
      </StatefulButton>
    );
  }

  return (
    <Button
      variant={variant}
      size="lg"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: false }}
      onPress={onPress}
      disabled={isDisabled}
      className="self-stretch"
    >
      {title}
    </Button>
  );
}

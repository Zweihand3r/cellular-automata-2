import { useEffect } from 'react';
import {
  MAX_SPEED_STEPS_PER_SECOND,
  MIN_SPEED_STEPS_PER_SECOND,
} from '../../constants/defaults';
import {
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SPEED,
} from '../../constants/volumeDefaults';
import { hasZeroNeighborBirth } from '../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  dismissNotification,
  notify,
  notifyError,
  type NotificationAction,
} from '../../state/useNotificationStore';
import { useUiStore } from '../../state/useUiStore';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';

const B0_SLOW_SPEED_STEPS_PER_SECOND = 2;
const B0_WARNING_MESSAGE = 'B0 may cause rapid flashing.';
const B0_PAUSED_WARNING_MESSAGE =
  'B0 may cause rapid flashing. Simulation paused.';

export function useRuleSafetyNotifications() {
  useEffect(() => {
    const instrumentSafety = subscribeToRuleSafety({
      getHasRisk: (state) => (
        hasZeroNeighborBirth(state.rule)
        || (
          state.ruleSplit.enabled
          && hasZeroNeighborBirth(state.ruleSplit.secondaryRule)
        )
      ),
      getIsPlaying: (state) => state.isPlaying,
      getSpeed: (state) => state.speed,
      isEnabled: () => useUiStore.getState().isB0SafetyPauseEnabled,
      maxSpeed: MAX_SPEED_STEPS_PER_SECOND,
      minSpeed: MIN_SPEED_STEPS_PER_SECOND,
      onPause: () => useInstrumentStore.setState({ isPlaying: false }),
      onResume: () => {
        useInstrumentStore.setState({ isPlaying: true });
      },
      onRunSlowly: () => {
        useInstrumentStore.setState((state) => ({
          isPlaying: true,
          speed: Math.min(state.speed, B0_SLOW_SPEED_STEPS_PER_SECOND),
        }));
      },
      onSetSlowSpeed: () => {
        useInstrumentStore.setState((state) => ({
          speed: Math.min(state.speed, B0_SLOW_SPEED_STEPS_PER_SECOND),
        }));
      },
      onSetSpeed: (speed) => {
        useInstrumentStore.getState().setSpeed(speed);
      },
      readSpeed: () => useInstrumentStore.getState().speed,
      subscribe: useInstrumentStore.subscribe,
    });
    const volumeSafety = subscribeToRuleSafety({
      getHasRisk: (state) => hasZeroNeighborBirth({ birth: state.birth }),
      getIsPlaying: (state) => state.isPlaying,
      getSpeed: (state) => state.speed,
      isEnabled: () => useUiStore.getState().isB0SafetyPauseEnabled,
      maxSpeed: MAX_VOLUME_SPEED,
      minSpeed: MIN_VOLUME_SPEED,
      onPause: () => useVolumeInstrumentStore.setState({ isPlaying: false }),
      onResume: () => {
        useVolumeInstrumentStore.setState({ isPlaying: true });
      },
      onRunSlowly: () => {
        useVolumeInstrumentStore.setState((state) => ({
          isPlaying: true,
          speed: Math.min(state.speed, B0_SLOW_SPEED_STEPS_PER_SECOND),
        }));
      },
      onSetSlowSpeed: () => {
        useVolumeInstrumentStore.setState((state) => ({
          speed: Math.min(state.speed, B0_SLOW_SPEED_STEPS_PER_SECOND),
        }));
      },
      onSetSpeed: (speed) => {
        useVolumeInstrumentStore.getState().setSpeed(speed);
      },
      readSpeed: () => useVolumeInstrumentStore.getState().speed,
      subscribe: useVolumeInstrumentStore.subscribe,
    });
    const unsubscribeSafetyPreference = useUiStore.subscribe(
      (state, previousState) => {
        if (
          previousState.isB0SafetyPauseEnabled
          && !state.isB0SafetyPauseEnabled
        ) {
          instrumentSafety.dismissWarning();
          volumeSafety.dismissWarning();
        }
      },
    );

    return () => {
      unsubscribeSafetyPreference();
      instrumentSafety.unsubscribe();
      volumeSafety.unsubscribe();
    };
  }, []);
}

type RuleSafetySubscriptionOptions<State> = RuleSafetyWarningActions & {
  getHasRisk: (state: State) => boolean;
  getIsPlaying: (state: State) => boolean;
  getSpeed: (state: State) => number;
  isEnabled: () => boolean;
  maxSpeed: number;
  minSpeed: number;
  onPause: () => void;
  subscribe: (
    listener: (state: State, previousState: State) => void,
  ) => () => void;
};

function subscribeToRuleSafety<State>({
  getHasRisk,
  getIsPlaying,
  getSpeed,
  isEnabled,
  maxSpeed,
  minSpeed,
  onPause,
  onResume,
  onRunSlowly,
  onSetSpeed,
  onSetSlowSpeed,
  readSpeed,
  subscribe,
}: RuleSafetySubscriptionOptions<State>) {
  let warningId: string | null = null;
  const dismissWarning = () => {
    if (warningId !== null) {
      dismissNotification(warningId);
      warningId = null;
    }
  };

  const unsubscribe = subscribe((state, previousState) => {
    const hasRisk = getHasRisk(state);
    const hadRisk = getHasRisk(previousState);

    if (!hadRisk && hasRisk) {
      dismissWarning();
      if (!isEnabled()) {
        return;
      }

      const wasPlaying = getIsPlaying(state);
      const speed = getSpeed(state);
      const showSlowAction = speed > B0_SLOW_SPEED_STEPS_PER_SECOND;

      if (wasPlaying) {
        onPause();
      }
      warningId = notifyRuleSafetyWarning({
        onResume,
        onRunSlowly,
        onSetSpeed,
        onSetSlowSpeed,
        readSpeed,
        maxSpeed,
        minSpeed,
        showSlowAction,
        wasPlaying,
      });
      return;
    }

    if (
      (hadRisk && !hasRisk)
      || (hasRisk && !getIsPlaying(previousState) && getIsPlaying(state))
    ) {
      dismissWarning();
    }
  });

  return {
    dismissWarning,
    unsubscribe: () => {
      unsubscribe();
      dismissWarning();
    },
  };
}

type RuleSafetyWarningActions = {
  onResume: () => void;
  onRunSlowly: () => void;
  onSetSpeed: (speed: number) => void;
  onSetSlowSpeed: () => void;
  readSpeed: () => number;
};

function notifyRuleSafetyWarning({
  onResume,
  onRunSlowly,
  onSetSpeed,
  onSetSlowSpeed,
  readSpeed,
  maxSpeed,
  minSpeed,
  showSlowAction,
  wasPlaying,
}: RuleSafetyWarningActions & {
  maxSpeed: number;
  minSpeed: number;
  showSlowAction: boolean;
  wasPlaying: boolean;
}) {
  const actions: NotificationAction[] = [];

  if (showSlowAction) {
    actions.push({
      label: wasPlaying ? 'Run slowly' : 'Slow to 2/s',
      onClick: wasPlaying ? onRunSlowly : onSetSlowSpeed,
    });
  }

  if (wasPlaying) {
    actions.push({
      label: 'Resume',
      onClick: onResume,
    });
  }

  return notifyError(
    wasPlaying ? B0_PAUSED_WARNING_MESSAGE : B0_WARNING_MESSAGE,
    {
      actions,
      dismissible: true,
      durationMs: null,
      overflow: {
        groups: [
          {
            id: 'speed',
            items: [
              {
                ariaValueText: (value) => `${value} steps per second`,
                id: 'speed',
                label: 'Speed',
                max: maxSpeed,
                min: minSpeed,
                output: (value) => `${value} steps/s`,
                readValue: readSpeed,
                type: 'slider',
                onChange: onSetSpeed,
              },
            ],
          },
          {
            id: 'preferences',
            items: [
              {
                id: 'disable-b0-safety',
                label: "Don't pause for B0 rules",
                type: 'button',
                onSelect: () => {
                  useUiStore.getState().setB0SafetyPauseEnabled(false);

                  if (wasPlaying) {
                    onResume();
                  }

                  notify('B0 safety pause disabled.', {
                    actions: [
                      {
                        label: 'Undo',
                        onClick: () => {
                          useUiStore.getState().setB0SafetyPauseEnabled(true);
                        },
                      },
                    ],
                  });
                },
              },
              {
                appearance: 'navigation',
                id: 'open-b0-settings',
                label: 'B0 warning settings',
                type: 'button',
                onSelect: openB0WarningSettings,
              },
            ],
          },
        ],
        keepNotificationOpenFor: ['open-b0-settings'],
        label: 'More B0 warning options',
      },
    },
  );
}

function openB0WarningSettings() {
  const uiState = useUiStore.getState();

  uiState.setActivePanelScreen('home');
  uiState.setSectionCollapsed('settings', false);
  uiState.setControlPanelOpen(true);

  revealB0WarningSettings();
}

function revealB0WarningSettings(remainingAttempts = 12) {
  window.requestAnimationFrame(() => {
    const setting = document.querySelector<HTMLElement>(
      '[data-b0-warning-settings]',
    );

    if (!setting) {
      if (remainingAttempts > 0) {
        revealB0WarningSettings(remainingAttempts - 1);
      }
      return;
    }

    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';

    setting.scrollIntoView({ behavior, block: 'center' });
    setting.querySelector<HTMLInputElement>('input')?.focus({
      preventScroll: true,
    });

    if (behavior === 'smooth') {
      window.setTimeout(() => {
        if (setting.isConnected) {
          setting.scrollIntoView({ behavior, block: 'center' });
        }
      }, 240);
    }
  });
}

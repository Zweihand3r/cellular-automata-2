import { useEffect } from 'react';
import { hasZeroNeighborBirth } from '../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  dismissNotification,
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
      getBirth: (state) => state.rule.birth,
      getIsPlaying: (state) => state.isPlaying,
      getSpeed: (state) => state.speed,
      isEnabled: () => useUiStore.getState().isB0SafetyPauseEnabled,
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
      subscribe: useInstrumentStore.subscribe,
    });
    const volumeSafety = subscribeToRuleSafety({
      getBirth: (state) => state.birth,
      getIsPlaying: (state) => state.isPlaying,
      getSpeed: (state) => state.speed,
      isEnabled: () => useUiStore.getState().isB0SafetyPauseEnabled,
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
  getBirth: (state: State) => readonly number[];
  getIsPlaying: (state: State) => boolean;
  getSpeed: (state: State) => number;
  isEnabled: () => boolean;
  onPause: () => void;
  subscribe: (
    listener: (state: State, previousState: State) => void,
  ) => () => void;
};

function subscribeToRuleSafety<State>({
  getBirth,
  getIsPlaying,
  getSpeed,
  isEnabled,
  onPause,
  onResume,
  onRunSlowly,
  onSetSlowSpeed,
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
    const hasRisk = hasZeroNeighborBirth({ birth: getBirth(state) });
    const hadRisk = hasZeroNeighborBirth({
      birth: getBirth(previousState),
    });

    if (!hadRisk && hasRisk) {
      dismissWarning();
      if (!isEnabled()) {
        return;
      }

      const wasPlaying = getIsPlaying(state);
      const showSlowAction = getSpeed(state) > B0_SLOW_SPEED_STEPS_PER_SECOND;

      if (wasPlaying) {
        onPause();
      }
      warningId = notifyRuleSafetyWarning({
        onResume,
        onRunSlowly,
        onSetSlowSpeed,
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
  onSetSlowSpeed: () => void;
};

function notifyRuleSafetyWarning({
  onResume,
  onRunSlowly,
  onSetSlowSpeed,
  showSlowAction,
  wasPlaying,
}: RuleSafetyWarningActions & {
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
    },
  );
}

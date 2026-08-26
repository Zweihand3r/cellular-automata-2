import { useId, useState } from 'react';
import {
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStop,
} from '../../../constants/visualPresets';
import { notify } from '../../../state/useNotificationStore';
import type { GradientStopsUpdater } from '../../../utilities/gradientUtils';

let nextGradientStopRowId = 0;

type GradientStopRowState = {
  stopCount: number;
  rowIds: string[];
};

type UseGradientStopRowsOptions = {
  addStop: () => void;
  removeStop: (index: number) => void;
  stops: AgeGradientStop[];
  updateStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
};

export function useGradientStopRows({
  addStop,
  removeStop,
  stops,
  updateStops,
}: UseGradientStopRowsOptions) {
  const canAddStop = stops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = stops.length > 2;
  const editorId = useId();
  const [stopRowState, setStopRowState] = useState<GradientStopRowState>(() => ({
    stopCount: stops.length,
    rowIds: createGradientStopRowIds(stops.length),
  }));
  let stopRowIds = stopRowState.rowIds;

  if (stopRowState.stopCount !== stops.length) {
    stopRowIds = stops.map((_, index) => (
      stopRowIds[index] ?? `${editorId}-gradient-stop-row-${index}`
    ));
    setStopRowState({
      stopCount: stops.length,
      rowIds: stopRowIds,
    });
  }

  const rowIds = stops.map((_, index) => (
    stopRowIds[index] ?? `${editorId}-gradient-stop-row-${index}`
  ));
  const updateStopRowIds = (
    updater: (currentRowIds: string[]) => string[],
  ) => {
    setStopRowState((currentState) => {
      const nextRowIds = updater(currentState.rowIds);

      return currentState.stopCount === nextRowIds.length
        && arraysMatch(currentState.rowIds, nextRowIds)
        ? currentState
        : {
            stopCount: nextRowIds.length,
            rowIds: nextRowIds,
          };
    });
  };

  const handleAddStop = () => {
    updateStopRowIds((currentRowIds) => {
      const alignedRowIds = reconcileStopRowIds(
        currentRowIds,
        stops.length,
      );

      return [...alignedRowIds, createGradientStopRowId()];
    });
    addStop();
  };

  const handleCloneStop = (index: number) => {
    let insertedIndex: number | undefined;
    let previousStopCount: number | undefined;

    updateStops((currentStops) => {
      const sourceStop = currentStops[index];

      if (
        !sourceStop
        || currentStops.length >= MAX_AGE_GRADIENT_STOPS
      ) {
        return currentStops;
      }

      previousStopCount = currentStops.length;
      insertedIndex = Math.min(index + 1, currentStops.length);

      return [
        ...currentStops.slice(0, insertedIndex),
        { ...sourceStop },
        ...currentStops.slice(insertedIndex),
      ];
    });

    if (insertedIndex !== undefined && previousStopCount !== undefined) {
      const nextIndex = insertedIndex;
      const currentStopCount = previousStopCount;

      updateStopRowIds((currentRowIds) => {
        const alignedRowIds = reconcileStopRowIds(
          currentRowIds,
          currentStopCount,
        );

        return [
          ...alignedRowIds.slice(0, nextIndex),
          createGradientStopRowId(),
          ...alignedRowIds.slice(nextIndex),
        ];
      });
    }
  };

  const handleDeleteStop = (index: number) => {
    const stop = stops[index];

    if (!canRemoveStop || !stop) {
      return;
    }

    const deletedStop = { ...stop };
    const deletedIndex = index;
    const deletedRowId = rowIds[deletedIndex] ?? createGradientStopRowId();

    updateStopRowIds((currentRowIds) => reconcileStopRowIds(
      currentRowIds,
      stops.length,
    ).filter((_, rowIndex) => rowIndex !== deletedIndex));
    removeStop(deletedIndex);

    notify('Gradient stop deleted.', {
      actions: [
        {
          label: 'Undo',
          onClick: () => restoreDeletedStop({
            deletedIndex,
            deletedRowId,
            deletedStop,
            updateStopRowIds,
            updateStops,
          }),
        },
      ],
    });
  };

  const commitStopPosition = (index: number, position: number) => {
    let sortedIndices: number[] | undefined;
    let stopCount: number | undefined;

    updateStops((currentStops) => {
      if (!currentStops[index]) {
        return currentStops;
      }

      stopCount = currentStops.length;
      const nextStops = currentStops.map((stop, stopIndex) => (
        stopIndex === index ? { ...stop, position } : stop
      ));
      sortedIndices = getSortedStopIndices(nextStops);

      return sortedIndices.map((stopIndex) => nextStops[stopIndex]);
    });

    if (sortedIndices && stopCount !== undefined) {
      const currentStopCount = stopCount;
      const nextSortedIndices = sortedIndices;

      updateStopRowIds((currentRowIds) => {
        const alignedRowIds = reconcileStopRowIds(
          currentRowIds,
          currentStopCount,
        );

        return nextSortedIndices.map(
          (stopIndex) => alignedRowIds[stopIndex]
            ?? createGradientStopRowId(),
        );
      });
    }
  };

  return {
    canAddStop,
    canRemoveStop,
    commitStopPosition,
    handleAddStop,
    handleCloneStop,
    handleDeleteStop,
    rowIds,
  };
}

type RestoreDeletedStopOptions = {
  deletedIndex: number;
  deletedRowId: string;
  deletedStop: AgeGradientStop;
  updateStopRowIds: (updater: (rowIds: string[]) => string[]) => void;
  updateStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
};

function restoreDeletedStop({
  deletedIndex,
  deletedRowId,
  deletedStop,
  updateStopRowIds,
  updateStops,
}: RestoreDeletedStopOptions) {
  let restoredIndex: number | undefined;
  let sortedIndices: number[] | undefined;
  let previousStopCount: number | undefined;

  updateStops((currentStops) => {
    if (currentStops.length >= MAX_AGE_GRADIENT_STOPS) {
      return currentStops;
    }

    previousStopCount = currentStops.length;
    restoredIndex = Math.min(deletedIndex, currentStops.length);
    const nextStops = [
      ...currentStops.slice(0, restoredIndex),
      deletedStop,
      ...currentStops.slice(restoredIndex),
    ];
    sortedIndices = getSortedStopIndices(nextStops);

    return sortedIndices.map((stopIndex) => nextStops[stopIndex]);
  });

  if (
    restoredIndex === undefined
    || !sortedIndices
    || previousStopCount === undefined
  ) {
    return;
  }

  const nextIndex = restoredIndex;
  const currentStopCount = previousStopCount;
  const nextSortedIndices = sortedIndices;

  updateStopRowIds((currentRowIds) => {
    const alignedRowIds = reconcileStopRowIds(
      currentRowIds,
      currentStopCount,
    );
    const nextRowIds = [
      ...alignedRowIds.slice(0, nextIndex),
      deletedRowId,
      ...alignedRowIds.slice(nextIndex),
    ];

    return nextSortedIndices.map(
      (stopIndex) => nextRowIds[stopIndex] ?? createGradientStopRowId(),
    );
  });
}

function createGradientStopRowId() {
  nextGradientStopRowId += 1;
  return `gradient-stop-row-${nextGradientStopRowId}`;
}

function createGradientStopRowIds(stopCount: number) {
  return Array.from(
    { length: stopCount },
    () => createGradientStopRowId(),
  );
}

function reconcileStopRowIds(rowIds: string[], stopCount: number) {
  if (rowIds.length === stopCount) {
    return rowIds;
  }

  if (rowIds.length > stopCount) {
    return rowIds.slice(0, stopCount);
  }

  return [
    ...rowIds,
    ...createGradientStopRowIds(stopCount - rowIds.length),
  ];
}

function arraysMatch(left: readonly string[], right: readonly string[]) {
  return left.length === right.length
    && left.every((value, index) => value === right[index]);
}

function getSortedStopIndices(stops: AgeGradientStop[]) {
  return stops
    .map((_, stopIndex) => stopIndex)
    .sort((leftIndex, rightIndex) => (
      stops[leftIndex].position - stops[rightIndex].position
    ));
}

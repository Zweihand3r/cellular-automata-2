import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode, RefCallback, UIEventHandler } from 'react';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import type { ControlSectionId } from '../../state/useUiStore';
import { InstrumentModeControl } from '../components/domain/instrument/InstrumentModeControl';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  PanelScreen,
  PanelScreenContent,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import {
  HomeScreenSections,
  type HomeScreenSectionsProps,
} from './HomeScreen';
import {
  VolumeHomeScreenSections,
  type VolumeHomeScreenSectionsProps,
} from './VolumeHomeScreen';
import './HomeScreenScaffold.css';

const homeSectionIds: ControlSectionId[] = [
  'simulation',
  'randomizer',
  'grid',
  'planet',
  'rule',
  'seed',
  'visual',
  'lineages',
  'draw',
  'snapshots',
  'settings',
];

const volumeHomeSectionIds: ControlSectionId[] = [
  'volume-simulation',
  'volume-randomizer',
  'volume-grid',
  'volume-rule',
  'volume-seed',
  'volume-lineages',
  'volume-visual',
  'settings',
];

const instrumentTransition = {
  duration: 0.26,
  ease: 'easeInOut' as const,
};

const instrumentVariants = {
  initial: (direction: number) => ({
    x: `${direction * 100}%`,
  }),
  animate: {
    x: 0,
  },
  exit: (direction: number) => ({
    x: `${direction * -100}%`,
  }),
};

type HomeScreenScaffoldProps = HomeScreenSectionsProps
  & VolumeHomeScreenSectionsProps
  & {
    scrollbar: ReactNode;
    scrollRef: RefCallback<HTMLDivElement>;
    onContentScroll: UIEventHandler<HTMLDivElement>;
  };

export function HomeScreenScaffold({
  scrollbar,
  scrollRef,
  onBrushDesignerOpen,
  onContentScroll,
  onControlsOpen,
  onRandomizerOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenScaffoldProps) {
  const instrumentMode = useInstrumentModeStore(
    (state) => state.instrumentMode,
  );
  const prefersReducedMotion = useReducedMotion();
  const direction = instrumentMode === '3d' ? 1 : -1;
  const transition = prefersReducedMotion
    ? { duration: 0 }
    : instrumentTransition;
  const sectionIds = instrumentMode === '3d'
    ? volumeHomeSectionIds
    : homeSectionIds;

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={sectionIds} />
        )}
        title={<InstrumentModeControl />}
      />

      <PanelScreenContent
        className="home-screen-scaffold-content"
        ref={scrollRef}
        onScroll={onContentScroll}
      >
        <AnimatePresence
          initial={false}
          custom={direction}
          mode="popLayout"
        >
          <motion.div
            key={instrumentMode}
            className="home-screen-scaffold-sections"
            custom={direction}
            variants={instrumentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={transition}
          >
            {instrumentMode === '2d'
              ? (
                  <HomeScreenSections
                    onBrushDesignerOpen={onBrushDesignerOpen}
                    onControlsOpen={onControlsOpen}
                    onRandomizerOpen={onRandomizerOpen}
                    onRuleConfigOpen={onRuleConfigOpen}
                    onSeedDesignerOpen={onSeedDesignerOpen}
                    onSnapshotsOpen={onSnapshotsOpen}
                    onVisualCustomizationOpen={onVisualCustomizationOpen}
                  />
                )
              : (
                  <VolumeHomeScreenSections
                    onControlsOpen={onControlsOpen}
                    onRandomizerOpen={onRandomizerOpen}
                    onRuleConfigOpen={onRuleConfigOpen}
                    onSeedDesignerOpen={onSeedDesignerOpen}
                  />
                )}
          </motion.div>
        </AnimatePresence>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}

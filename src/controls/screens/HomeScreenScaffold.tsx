import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode, RefCallback, UIEventHandler } from 'react';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import type { ControlSectionId } from '../../state/useUiStore';
import { InstrumentModeControl } from '../components/domain/instrument/InstrumentModeControl';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { CollapsibleSectionStack } from '../components/layout/CollapsibleSection';
import { PanelScreen } from '../components/layout/PanelScreen';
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
  'scene',
  'camera',
  'rule',
  'seed',
  'visual',
  'regions',
  'lineages',
  'brush',
  'selection',
  'snapshots',
  'export',
  'settings',
];

const volumeHomeSectionIds: ControlSectionId[] = [
  'volume-simulation',
  'volume-randomizer',
  'volume-grid',
  'volume-scene',
  'volume-camera',
  'volume-rule',
  'volume-seed',
  'volume-lineages',
  'volume-visual',
  'snapshots',
  'export',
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
  onBrushPatternCatalogueOpen,
  onContentScroll,
  onControlsOpen,
  onRandomizerOpen,
  onPatternCatalogueOpen,
  onSeedPatternCatalogueOpen,
  onRuleConfigOpen,
  onSceneEditorOpen,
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

      <div className="home-screen-scaffold-content-frame overlay-scrollbar-host">
        <div className="home-screen-scaffold-content-stage">
          <AnimatePresence
            initial={false}
            custom={direction}
            mode="popLayout"
          >
            <motion.div
              key={instrumentMode}
              className="panel-screen-content home-screen-scaffold-content"
              custom={direction}
              ref={scrollRef}
              variants={instrumentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={transition}
              onScroll={onContentScroll}
            >
              <CollapsibleSectionStack className="home-screen-scaffold-sections">
                {instrumentMode === '2d'
                  ? (
                      <HomeScreenSections
                        onBrushDesignerOpen={onBrushDesignerOpen}
                        onBrushPatternCatalogueOpen={onBrushPatternCatalogueOpen}
                        onControlsOpen={onControlsOpen}
                        onRandomizerOpen={onRandomizerOpen}
                        onPatternCatalogueOpen={onPatternCatalogueOpen}
                        onSeedPatternCatalogueOpen={onSeedPatternCatalogueOpen}
                        onRuleConfigOpen={onRuleConfigOpen}
                        onSceneEditorOpen={onSceneEditorOpen}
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
                        onSnapshotsOpen={onSnapshotsOpen}
                        onVisualCustomizationOpen={onVisualCustomizationOpen}
                      />
                    )}
              </CollapsibleSectionStack>
            </motion.div>
          </AnimatePresence>
        </div>
        {scrollbar}
      </div>
    </PanelScreen>
  );
}

import { useEffect } from 'react';
import { useInstrumentStore } from '../../state/useInstrumentStore';

export function useSeedDesignerPreviewSession(requested: boolean) {
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const beginSeedDesignerPreview = useInstrumentStore(
    (state) => state.beginSeedDesignerPreview,
  );
  const endSeedDesignerPreview = useInstrumentStore(
    (state) => state.endSeedDesignerPreview,
  );
  const active = requested && displayMode === 'flat';

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    beginSeedDesignerPreview();

    return endSeedDesignerPreview;
  }, [active, beginSeedDesignerPreview, endSeedDesignerPreview]);
}

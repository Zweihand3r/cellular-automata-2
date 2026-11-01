import { useEffect } from 'react';
import { useInstrumentStore } from '../../state/useInstrumentStore';

export function useSeedDesignerPreviewSession(requested: boolean) {
  const beginSeedDesignerPreview = useInstrumentStore(
    (state) => state.beginSeedDesignerPreview,
  );
  const endSeedDesignerPreview = useInstrumentStore(
    (state) => state.endSeedDesignerPreview,
  );

  useEffect(() => {
    if (!requested) {
      return undefined;
    }

    beginSeedDesignerPreview();

    return endSeedDesignerPreview;
  }, [requested, beginSeedDesignerPreview, endSeedDesignerPreview]);
}

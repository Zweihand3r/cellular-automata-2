import { useShallow } from 'zustand/react/shallow';
import { RotateCcw } from 'lucide-react';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { Button } from '../../ui/Button';
import './UserPatternLibraryStatus.css';

export function UserPatternLibraryStatus() {
  const { entries, ready, error, load } = useUserPatternStore(useShallow((store) => ({
    entries: store.entries,
    ready: store.ready,
    error: store.error,
    load: store.load,
  })));
  const byteLength = entries.reduce((sum, entry) => sum + entry.byteLength, 0);
  return (
    <div className="user-pattern-library-status">
      <span>
        {ready ? `${entries.length} patterns · ${(byteLength / 1024).toFixed(1)} KiB`
          : error ? 'Local library unavailable' : 'Loading local library…'}
      </span>
      {error && <div className="user-pattern-library-error" role="alert">
        <span>{error}</span>
        {!ready && <Button icon={<RotateCcw size={13} />} onClick={() => void load()}>Retry</Button>}
      </div>}
    </div>
  );
}

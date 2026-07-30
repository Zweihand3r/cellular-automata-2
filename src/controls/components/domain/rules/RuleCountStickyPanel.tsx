import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import './RuleCountStickyPanel.css';

export function RuleCountStickyPanel({
  children,
  scrollRoot,
}: {
  children: ReactNode;
  scrollRoot: HTMLElement | null;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useLayoutEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !scrollRoot) {
      return undefined;
    }

    const updateStuckState = (
      sentinelTop: number,
      rootTop: number,
    ) => {
      setIsStuck(sentinelTop < rootTop);
    };
    const rootTop = scrollRoot.getBoundingClientRect().top;

    updateStuckState(sentinel.getBoundingClientRect().top, rootTop);

    const observer = new IntersectionObserver(
      ([entry]) => {
        const observedRootTop =
          entry.rootBounds?.top ??
          scrollRoot.getBoundingClientRect().top;

        updateStuckState(entry.boundingClientRect.top, observedRootTop);
      },
      {
        root: scrollRoot,
        threshold: 0,
      },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [scrollRoot]);

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="rule-count-sticky-sentinel"
      />
      <div
        className={[
          'rule-count-sticky-panel',
          isStuck ? 'is-stuck' : '',
        ].filter(Boolean).join(' ')}
      >
        {children}
      </div>
    </>
  );
}

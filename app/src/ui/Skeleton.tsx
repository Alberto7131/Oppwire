import type { SkeletonProps } from './types';

export function Skeleton({ kind = 'card', count = 1, label }: SkeletonProps) {
  const rows = Array.from({ length: count }, (_, i) => kind === 'row' ? (
    <div key={i} className="ow-skel-row">
      <span className="ow-skel ow-skel--sq" /><span className="ow-skel" style={{ width: '18%' }} /><span className="ow-skel" style={{ flex: 1 }} />
      <span className="ow-skel" style={{ width: '80px' }} /><span className="ow-skel" style={{ width: '40px' }} />
    </div>
  ) : (
    <div key={i} className="ow-skel-card">
      <div className="ow-skel-row"><span className="ow-skel ow-skel--sq" /><span className="ow-skel" style={{ width: '30%' }} /></div>
      <span className="ow-skel" style={{ width: '92%' }} /><span className="ow-skel" style={{ width: '64%' }} />
      <div className="ow-skel-row"><span className="ow-skel ow-skel--chip" /><span className="ow-skel ow-skel--chip" /></div>
    </div>
  ));
  return <div className="ow-skel-wrap" role="status" aria-label={label || 'Loading posts'} aria-busy="true">{rows}</div>;
}

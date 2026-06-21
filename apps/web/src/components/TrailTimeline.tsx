import { ExternalLink, MapPinned } from 'lucide-react';
import { StatusPill } from './StatusPill';
import type { TrailItem } from '../lib/types';

interface TrailTimelineProps {
  items: TrailItem[];
}

export function TrailTimeline({ items }: TrailTimelineProps) {
  return (
    <section className="trail-section" aria-label="Verifiable trail">
      <div className="trail-heading">
        <div className="panel-heading">
          <MapPinned size={18} />
          <div>
            <span className="eyebrow">Verifiable trail</span>
            <h2>Every autonomous action leaves a marker</h2>
          </div>
        </div>
      </div>

      <div className="timeline">
        {items.map((item) => (
          <article className="timeline-item" key={item.id}>
            <div className="timeline-dot" />
            <div className="timeline-content">
              <div className="timeline-title-row">
                <div>
                  <span className="timestamp">{new Date(item.timestamp).toLocaleTimeString()}</span>
                  <h3>{item.title}</h3>
                </div>
                <StatusPill status={item.status} />
              </div>
              <p>{item.summary}</p>
              <div className="reference-row">
                {item.txDigest ? <Reference label="Sui tx" value={item.txDigest} /> : null}
                {item.suiObjectId ? <Reference label="Sui object" value={item.suiObjectId} /> : null}
                {item.walrus ? (
                  <a href={item.walrus.aggregatorUrl} target="_blank" rel="noreferrer">
                    Walrus blob <ExternalLink size={13} />
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Reference({ label, value }: { label: string; value: string }) {
  return (
    <span title={value}>
      {label}: {value.slice(0, 10)}...
    </span>
  );
}

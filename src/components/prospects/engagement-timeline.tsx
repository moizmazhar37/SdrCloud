import type { Interaction } from '@/lib/types';
import { format } from 'date-fns';

type EngagementTimelineProps = {
  interactions: Interaction[];
};

export default function EngagementTimeline({ interactions }: EngagementTimelineProps) {
  if (interactions.length === 0) {
    return <div className="text-center text-muted-foreground py-8">No interactions yet.</div>;
  }
  return (
    <div className="relative">
      <div className="absolute left-4 top-0 h-full w-0.5 bg-border -translate-x-1/2" />
      <ul className="space-y-8">
        {interactions.map((item) => (
          <li key={item.id} className="relative flex items-start">
             <div className="absolute left-4 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-secondary ring-8 ring-background -translate-x-1/2">
              <item.icon className="h-4 w-4 text-secondary-foreground" />
            </div>
            <div className="flex-1 ml-12">
              <p className="font-semibold text-sm">{item.description}</p>
              <time className="text-xs text-muted-foreground">
                  {format(new Date(item.timestamp), "MMM d, yyyy 'at' p")}
              </time>
              {item.details && (
                 <p className="text-xs text-muted-foreground mt-1 bg-muted p-2 rounded-md border">
                    {Object.entries(item.details).map(([key, value]) => `${key}: ${value}`).join(', ')}
                 </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

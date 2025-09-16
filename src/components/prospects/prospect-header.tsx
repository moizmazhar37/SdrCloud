import type { Prospect } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

type ProspectHeaderProps = {
  prospect: Prospect;
};

const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Engaged': return 'default';
      case 'Converted': return 'secondary';
      case 'New': return 'outline';
      default: return 'destructive';
    }
};

export default function ProspectHeader({ prospect }: ProspectHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border">
          <AvatarImage src={prospect.avatarUrl} alt={prospect.name} data-ai-hint="person" />
          <AvatarFallback>{prospect.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{prospect.name}</h1>
          <p className="text-muted-foreground">
            {prospect.title} at {prospect.company}
          </p>
        </div>
        <Badge variant={getBadgeVariant(prospect.status)} className="h-fit">{prospect.status}</Badge>
      </div>
    </div>
  );
}

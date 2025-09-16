import type { Prospect } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, Building } from 'lucide-react';

type ProspectDetailsCardProps = {
  prospect: Prospect;
};

export default function ProspectDetailsCard({ prospect }: ProspectDetailsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Prospect Details</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3 text-sm">
          <li className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <a href={`mailto:${prospect.email}`} className="hover:text-primary transition-colors">
              {prospect.email}
            </a>
          </li>
          <li className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>{prospect.phone}</span>
          </li>
          <li className="flex items-center gap-3">
            <Building className="h-4 w-4 text-muted-foreground" />
            <span>{prospect.company}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}

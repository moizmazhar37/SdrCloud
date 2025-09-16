'use client'

import type { Prospect } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

type EngagementScoreProps = {
  prospect: Prospect;
};

export default function EngagementScore({ prospect }: EngagementScoreProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Engagement Score</CardTitle>
        <CardDescription>Based on recent interactions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-2">
            <span className="text-4xl font-bold text-primary">{prospect.score}</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
        </div>
        <Progress value={prospect.score} className="w-full" />
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between"><span>Email Open Rate</span> <span>{prospect.engagementData.emailOpenRate}%</span></div>
            <div className="flex justify-between"><span>Click-Through Rate</span> <span>{prospect.engagementData.clickThroughRate}%</span></div>
            <div className="flex justify-between"><span>Preferred Channel</span> <span className="capitalize font-semibold">{prospect.engagementData.preferredChannel}</span></div>
        </div>
      </CardContent>
    </Card>
  );
}

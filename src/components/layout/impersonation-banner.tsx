
'use client';

import { useRole } from "@/hooks/use-role";
import { Button } from "../ui/button";
import { UserCog, X, Eye } from "lucide-react";
import { Badge } from "../ui/badge";

export function ImpersonationBanner() {
    const { userProfile, exitViewAs, isReadOnly } = useRole();

    if (!userProfile?.impersonating) {
        return null;
    }

    return (
        <div className="sticky top-0 z-50 flex h-10 items-center justify-center gap-4 bg-destructive px-4 text-sm font-medium text-destructive-foreground">
            <UserCog className="h-5 w-5 flex-shrink-0" />
            <p>
                You are currently viewing the app as <span className="font-bold">{userProfile.name}</span>.
            </p>
             {isReadOnly && (
                <Badge variant="outline" className="bg-destructive-foreground/20 text-destructive-foreground border-destructive-foreground/50">
                    <Eye className="mr-2 h-4 w-4" />
                    Read-Only Mode
                </Badge>
            )}
            <Button
                variant="destructive"
                size="sm"
                onClick={exitViewAs}
                className="h-7 border-destructive-foreground/50 hover:bg-destructive-foreground/20"
            >
                <X className="mr-2 h-4 w-4" />
                Stop Impersonating
            </Button>
        </div>
    )
}

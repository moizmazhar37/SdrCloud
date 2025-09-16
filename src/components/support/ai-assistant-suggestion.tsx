
'use client';

import * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Bot } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface AIAssistantSuggestionProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIAssistantSuggestion({ isOpen, onOpenChange }: AIAssistantSuggestionProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent asChild>
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg sm:rounded-lg"
        >
            <AlertDialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-2">
                <Bot className="h-8 w-8 text-primary" />
            </div>
            <AlertDialogTitle className="text-center">Need a Quick Answer?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
                Before creating a ticket, try asking our AI Assistant. It can often provide instant solutions to common questions.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel>I'll create a ticket</AlertDialogCancel>
            <AlertDialogAction asChild>
                <Link href="/ai-assistant">
                    Chat with AI Assistant
                </Link>
            </AlertDialogAction>
            </AlertDialogFooter>
        </motion.div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

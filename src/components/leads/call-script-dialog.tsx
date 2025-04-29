"use client";

import type { FC } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react';
import type { CallHotLeadOutput } from '@/ai/flows/call-hot-lead-flow'; // Use the correct type
import { ScrollArea } from '@/components/ui/scroll-area'; // Import ScrollArea

interface CallScriptDialogProps {
  isOpen: boolean;
  onClose: () => void;
  leadName: string;
  content: CallHotLeadOutput | null;
  isLoading: boolean;
  error: string | null;
}

const CallScriptDialog: FC<CallScriptDialogProps> = ({
  isOpen,
  onClose,
  leadName,
  content,
  isLoading,
  error
}) => {
  const script = content?.callScript;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Call Script for {leadName}</DialogTitle>
          <DialogDescription>
            Generated call script to engage this hot lead effectively.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4"> {/* Wrap content in ScrollArea */}
          <div className="py-4 space-y-6">
            {isLoading && (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
              </div>
            )}
            {error && (
              <div className="text-destructive text-center p-4 border border-destructive rounded-md">
                Error generating call script: {error}
              </div>
            )}
            {script && !isLoading && !error && (
              <>
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Opening:</h3>
                  <p className="bg-secondary p-3 rounded-md text-secondary-foreground whitespace-pre-wrap">{script.opening}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Key Points:</h3>
                  <ul className="list-disc list-inside bg-secondary p-3 rounded-md text-secondary-foreground space-y-1">
                    {script.keyPoints.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                </div>
                 <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Questions to Ask:</h3>
                   <ul className="list-disc list-inside bg-secondary p-3 rounded-md text-secondary-foreground space-y-1">
                    {script.questionsToAsk.map((question, index) => (
                      <li key={index}>{question}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Closing:</h3>
                  <p className="bg-secondary p-3 rounded-md text-secondary-foreground whitespace-pre-wrap">{script.closing}</p>
                </div>
              </>
            )}
             {!script && !isLoading && !error && !isOpen && (
                <div className="text-muted-foreground text-center p-4">
                    Generate a script to see it here.
                 </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CallScriptDialog;

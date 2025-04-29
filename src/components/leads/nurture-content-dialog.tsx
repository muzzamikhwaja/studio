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
import type { GenerateNurtureContentOutput } from '@/ai/flows/generate-nurture-content';

interface NurtureContentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  leadName: string;
  content: GenerateNurtureContentOutput | null;
  isLoading: boolean;
  error: string | null;
}

const NurtureContentDialog: FC<NurtureContentDialogProps> = ({
  isOpen,
  onClose,
  leadName,
  content,
  isLoading,
  error
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Nurture Content for {leadName}</DialogTitle>
          <DialogDescription>
            Generated personalized email content based on the lead's temperature.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </div>
          )}
          {error && (
             <div className="text-destructive text-center p-4 border border-destructive rounded-md">
              Error generating content: {error}
             </div>
          )}
          {content && !isLoading && !error && (
            <>
              <div>
                <h3 className="font-semibold text-lg mb-1">Subject:</h3>
                <p className="bg-secondary p-3 rounded-md text-secondary-foreground">{content.emailSubject}</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Body:</h3>
                <div className="bg-secondary p-3 rounded-md text-secondary-foreground whitespace-pre-wrap">
                  {content.emailBody}
                </div>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NurtureContentDialog;

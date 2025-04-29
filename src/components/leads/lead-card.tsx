"use client";

import type { FC } from 'react';
import type { Lead } from '@/services/crm';
import type { AnalyzeLeadOutput } from '@/ai/flows/analyze-lead';
import type { GenerateNurtureContentOutput } from '@/ai/flows/generate-nurture-content';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flame, Snowflake, BrainCircuit, MessageSquareText, Loader2 } from 'lucide-react';
import { analyzeLead } from '@/ai/flows/analyze-lead';
import { generateNurtureContent } from '@/ai/flows/generate-nurture-content';
import { useToast } from "@/hooks/use-toast";
import NurtureContentDialog from './nurture-content-dialog';
import React, { useState, useCallback } from 'react';

interface LeadCardProps {
  lead: Lead;
}

const LeadCard: FC<LeadCardProps> = ({ lead }) => {
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<AnalyzeLeadOutput | null>(null);
  const [nurtureContent, setNurtureContent] = useState<GenerateNurtureContentOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAnalyzeLead = useCallback(async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null); // Clear previous results
    try {
      const result = await analyzeLead({ lead });
      setAnalysisResult(result);
      toast({
        title: "Analysis Complete",
        description: `Lead ${lead.name} classified as ${result.temperature}.`,
      });
    } catch (error) {
      console.error("Error analyzing lead:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during analysis.";
      setAnalysisError(errorMessage);
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [lead, toast]);

  const handleGenerateContent = useCallback(async () => {
    if (!analysisResult) {
       toast({
         title: "Analysis Required",
         description: "Please analyze the lead first to determine its temperature.",
         variant: "destructive",
       });
       return;
    }
    setIsGenerating(true);
    setGenerationError(null);
    setNurtureContent(null); // Clear previous content
    setIsDialogOpen(true); // Open dialog immediately to show loading state

    try {
      const result = await generateNurtureContent({
        leadName: lead.name,
        leadEmail: lead.email,
        leadTemperature: analysisResult.temperature,
        leadDetails: JSON.stringify(lead, null, 2), // Pass all details
      });
      setNurtureContent(result);
      // Toast is now redundant as content is shown in dialog
    } catch (error) {
      console.error("Error generating content:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during content generation.";
      setGenerationError(errorMessage);
       toast({ // Still show toast on error
         title: "Content Generation Failed",
         description: errorMessage,
         variant: "destructive",
       });
    } finally {
      setIsGenerating(false);
    }
  }, [lead, analysisResult, toast]);

  const getTemperatureIcon = (temperature: 'hot' | 'cold' | undefined) => {
    if (!temperature) return <BrainCircuit className="text-muted-foreground" />;
    return temperature === 'hot' ? <Flame className="text-destructive" /> : <Snowflake className="text-blue-500" />;
  };

  const getTemperatureVariant = (temperature: 'hot' | 'cold' | undefined) => {
    if (!temperature) return "secondary";
    return temperature === 'hot' ? 'destructive' : 'default';
  };

  return (
    <>
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{lead.name}</CardTitle>
              <CardDescription>{lead.email}</CardDescription>
              {lead.company && <CardDescription>Company: {lead.company}</CardDescription>}
            </div>
             <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                     <Badge variant={getTemperatureVariant(analysisResult?.temperature)} className="flex items-center gap-1 cursor-default">
                        {getTemperatureIcon(analysisResult?.temperature)}
                        {analysisResult ? analysisResult.temperature.charAt(0).toUpperCase() + analysisResult.temperature.slice(1) : 'Analyze'}
                      </Badge>
                  </TooltipTrigger>
                  {analysisResult && (
                    <TooltipContent>
                      <p>{analysisResult.reason}</p>
                    </TooltipContent>
                  )}
                   {!analysisResult && !isAnalyzing && (
                      <TooltipContent>
                        <p>Click 'Analyze' to assess lead temperature.</p>
                      </TooltipContent>
                   )}
                </Tooltip>
            </TooltipProvider>
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          {analysisError && <p className="text-destructive text-xs mb-2">Analysis Error: {analysisError}</p>}
          {/* Display other lead details if needed */}
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={handleAnalyzeLead} disabled={isAnalyzing}>
            {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
            Analyze
          </Button>
          <Button variant="accent" size="sm" onClick={handleGenerateContent} disabled={isGenerating || !analysisResult}>
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MessageSquareText className="mr-2 h-4 w-4" />}
            Nurture
          </Button>
        </CardFooter>
      </Card>
       <NurtureContentDialog
         isOpen={isDialogOpen}
         onClose={() => setIsDialogOpen(false)}
         leadName={lead.name}
         content={nurtureContent}
         isLoading={isGenerating}
         error={generationError}
       />
    </>
  );
};

// Need Tooltip components for the badge hover effect
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


export default LeadCard;

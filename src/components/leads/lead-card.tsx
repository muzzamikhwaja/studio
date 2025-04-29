"use client";

import type { FC } from 'react';
import type { Lead } from '@/services/crm';
import type { AnalyzeLeadOutput } from '@/ai/flows/analyze-lead';
import type { GenerateNurtureContentOutput } from '@/ai/flows/generate-nurture-content';
import type { CallHotLeadOutput } from '@/ai/flows/call-hot-lead-flow'; // Import new types
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flame, Snowflake, BrainCircuit, MessageSquareText, Loader2, Phone } from 'lucide-react'; // Added Phone icon
import { analyzeLead } from '@/ai/flows/analyze-lead';
import { generateNurtureContent } from '@/ai/flows/generate-nurture-content';
import { generateCallScript } from '@/ai/flows/call-hot-lead-flow'; // Import new flow
import { useToast } from "@/hooks/use-toast";
import NurtureContentDialog from './nurture-content-dialog';
import CallScriptDialog from './call-script-dialog'; // Import new dialog
import React, { useState, useCallback } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface LeadCardProps {
  lead: Lead;
}

const LeadCard: FC<LeadCardProps> = ({ lead }) => {
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<AnalyzeLeadOutput | null>(null);
  const [nurtureContent, setNurtureContent] = useState<GenerateNurtureContentOutput | null>(null);
  const [callScriptContent, setCallScriptContent] = useState<CallHotLeadOutput | null>(null); // State for call script
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingNurture, setIsGeneratingNurture] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false); // State for script generation loading
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [nurtureError, setNurtureError] = useState<string | null>(null);
  const [scriptError, setScriptError] = useState<string | null>(null); // State for script generation error
  const [isNurtureDialogOpen, setIsNurtureDialogOpen] = useState(false);
  const [isCallScriptDialogOpen, setIsCallScriptDialogOpen] = useState(false); // State for call script dialog

  const handleAnalyzeLead = useCallback(async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null); // Clear previous results
    setNurtureContent(null); // Clear dependent content
    setCallScriptContent(null); // Clear dependent content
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

  const handleGenerateNurtureContent = useCallback(async () => {
    if (!analysisResult) {
       toast({
         title: "Analysis Required",
         description: "Please analyze the lead first to determine its temperature.",
         variant: "destructive",
       });
       return;
    }
    setIsGeneratingNurture(true);
    setNurtureError(null);
    setNurtureContent(null); // Clear previous content
    setIsNurtureDialogOpen(true); // Open dialog immediately to show loading state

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
      console.error("Error generating nurture content:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during content generation.";
      setNurtureError(errorMessage);
       toast({ // Still show toast on error
         title: "Nurture Content Generation Failed",
         description: errorMessage,
         variant: "destructive",
       });
    } finally {
      setIsGeneratingNurture(false);
    }
  }, [lead, analysisResult, toast]);

  const handleGenerateCallScript = useCallback(async () => {
      if (!analysisResult || analysisResult.temperature !== 'hot') {
        toast({
          title: "Hot Lead Required",
          description: "Call script generation is only available for analyzed 'hot' leads.",
          variant: "destructive",
        });
        return;
      }
      setIsGeneratingScript(true);
      setScriptError(null);
      setCallScriptContent(null); // Clear previous script
      setIsCallScriptDialogOpen(true); // Open dialog

      try {
        const result = await generateCallScript({
          leadName: lead.name,
          leadEmail: lead.email,
          company: lead.company,
          analysisReason: analysisResult.reason,
          leadDetails: JSON.stringify(lead, null, 2),
        });
        setCallScriptContent(result);
      } catch (error) {
        console.error("Error generating call script:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during script generation.";
        setScriptError(errorMessage);
        toast({
          title: "Call Script Generation Failed",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsGeneratingScript(false);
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

  const isHotLead = analysisResult?.temperature === 'hot';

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
          {/* Example: Displaying lead source if available */}
          {lead.source && <p className="text-xs text-muted-foreground mt-2">Source: {lead.source}</p>}
        </CardContent>
        <CardFooter className="grid grid-cols-3 gap-2">
          <Button
             variant="outline"
             size="sm"
             onClick={handleAnalyzeLead}
             disabled={isAnalyzing}
             className="w-full"
          >
            {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
            Analyze
          </Button>
          <Button
             variant={isHotLead ? 'destructive' : 'default'} // Change variant based on temp
             size="sm"
             onClick={handleGenerateNurtureContent}
             disabled={isGeneratingNurture || !analysisResult}
             className="w-full"
          >
            {isGeneratingNurture ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MessageSquareText className="mr-2 h-4 w-4" />}
            Nurture
          </Button>
           <Button
             variant="accent"
             size="sm"
             onClick={handleGenerateCallScript}
             disabled={isGeneratingScript || !isHotLead} // Disable if not hot or already generating
             className="w-full"
             aria-label="Generate Call Script"
          >
            {isGeneratingScript ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Phone className="mr-2 h-4 w-4" />}
            Call Script
          </Button>
        </CardFooter>
      </Card>

       <NurtureContentDialog
         isOpen={isNurtureDialogOpen}
         onClose={() => setIsNurtureDialogOpen(false)}
         leadName={lead.name}
         content={nurtureContent}
         isLoading={isGeneratingNurture}
         error={nurtureError}
       />

       <CallScriptDialog
         isOpen={isCallScriptDialogOpen}
         onClose={() => setIsCallScriptDialogOpen(false)}
         leadName={lead.name}
         content={callScriptContent}
         isLoading={isGeneratingScript}
         error={scriptError}
        />
    </>
  );
};


export default LeadCard;

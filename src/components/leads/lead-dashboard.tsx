"use client";

import type { FC } from 'react';
import React, { useState, useEffect } from 'react';
import { getLeads, type Lead } from '@/services/crm';
import LeadCard from './lead-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card"; // Import Card components here

const LeadDashboard: FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeads = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Simulate network delay
        // await new Promise(resolve => setTimeout(resolve, 1500));
        const fetchedLeads = await getLeads();
        setLeads(fetchedLeads);
      } catch (err) {
         console.error("Failed to fetch leads:", err);
         const errorMessage = err instanceof Error ? err.message : "An unknown error occurred while fetching leads.";
         setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeads();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight">Lead Dashboard</h2>

      {error && (
         <Alert variant="destructive">
           <Terminal className="h-4 w-4" />
           <AlertTitle>Error Fetching Leads</AlertTitle>
           <AlertDescription>
             {error} Please check your CRM connection or try again later.
           </AlertDescription>
         </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"> {/* Added xl breakpoint */}
        {isLoading &&
          Array.from({ length: 4 }).map((_, index) => ( // Changed length to 4
            <Card key={index} className="shadow-md">
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                     <Skeleton className="h-4 w-1/3 mt-1" /> {/* Added skeleton for company/source */}
                </CardHeader>
                <CardContent>
                   {/* Add skeleton for potential extra info */}
                   <Skeleton className="h-4 w-full mb-2" />
                   <Skeleton className="h-4 w-5/6" />
                </CardContent>
                 <CardFooter className="grid grid-cols-3 gap-2"> {/* Match button layout */}
                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-9 w-full" />
                </CardFooter>
            </Card>
          ))}

        {!isLoading && !error && leads.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground">No leads found.</p>
        )}

        {!isLoading && !error && leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}
      </div>
    </div>
  );
};


export default LeadDashboard;

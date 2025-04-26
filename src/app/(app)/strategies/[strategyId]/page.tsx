'use client';
import { useParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react"
import { StrategyPerformance, getStrategyData } from '@/services/strategy-data'; // Assume this exists

// Define strategy metadata structure (could be fetched or hardcoded)
interface StrategyMeta {
  id: string;
  name: string;
  description: string;
}

// Hardcoded metadata for now, could be moved to a separate file or CMS
const strategiesMeta: Record<string, StrategyMeta> = {
  'dogs-of-dow': { id: 'dogs-of-dow', name: 'Dogs of the Dow', description: 'Invests in the 10 highest dividend-yielding Dow stocks based on year-end prices.' },
  'faang': { id: 'faang', name: 'FAANG Momentum', description: 'Tracks momentum among top tech stocks (Facebook, Apple, Amazon, Netflix, Google).' },
  'min-variance': { id: 'min-variance', name: 'Minimum Variance Portfolio', description: 'Constructs a portfolio with the lowest possible risk (variance).' },
  'trend': { id: 'trend', name: 'Trend Following', description: 'Capitalizes on established market trends across asset classes.' },
  'seasonal': { id: 'seasonal', name: 'Seasonal Rotation', description: 'Exploits predictable seasonal patterns in asset returns.' },
  'kelly': { id: 'kelly', name: 'Kelly Optimal Growth', description: 'Determines optimal position sizing based on the Kelly Criterion for maximizing long-term growth.' },
};


export default function StrategyDetailPage() {
  const params = useParams();
  const strategyId = params.strategyId as string; // Get strategy ID from URL
  const strategyMeta = strategiesMeta[strategyId];

  const [performanceData, setPerformanceData] = useState<StrategyPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!strategyId) return; // Wait for ID

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
         // TODO: Replace with actual API call to fetch strategy data
         // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1200));
        // Use a mock data service for now
        const data = await getStrategyData(strategyId);
        setPerformanceData(data);
      } catch (err) {
        console.error(`Error fetching data for strategy ${strategyId}:`, err);
        setError(`Failed to load data for ${strategyMeta?.name ?? strategyId}. Please try again later.`);
        setPerformanceData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [strategyId, strategyMeta?.name]); // Re-fetch if strategyId changes

  if (!strategyMeta) {
     // Handle case where strategy ID is invalid
     return (
       <Alert variant="destructive">
         <Terminal className="h-4 w-4" />
         <AlertTitle>Error: Strategy Not Found</AlertTitle>
         <AlertDescription>
           The requested strategy ID '{strategyId}' does not exist. Please check the URL or return to the strategies list.
         </AlertDescription>
       </Alert>
     )
  }


  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">{strategyMeta.name}</h1>
      <p className="text-lg text-muted-foreground mb-8">{strategyMeta.description}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Placeholder for Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Chart</CardTitle>
            <CardDescription>Equity Curve / Drawdown</CardDescription>
          </CardHeader>
          <CardContent>
            {/* TODO: Implement chart using ShadCN charts / Recharts */}
            <Skeleton className="h-[300px] w-full" />
            <p className="text-center text-sm text-muted-foreground mt-4">Chart implementation pending.</p>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Key Metrics</CardTitle>
            <CardDescription>Summary statistics</CardDescription>
          </CardHeader>
          <CardContent>
            {/* TODO: Calculate and display key metrics (CAGR, Sharpe, Max Drawdown, etc.) */}
             {loading ? (
                <div className="space-y-3">
                   <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-1/4" /></div>
                   <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-1/4" /></div>
                   <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-1/4" /></div>
                   <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-1/4" /></div>
                </div>
             ) : error ? (
                 <p className="text-sm text-destructive">{error}</p>
             ) : (
                <div className="space-y-2 text-sm">
                   <div className="flex justify-between"><span className="text-muted-foreground">CAGR:</span> <span>--.--%</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Sharpe Ratio:</span> <span>-.--</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Max Drawdown:</span> <span>--.--%</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Volatility:</span> <span>--.--%</span></div>
                   {/* Add more metrics */}
                </div>
             )}
               <p className="text-center text-sm text-muted-foreground mt-4">Metrics calculation pending.</p>
          </CardContent>
        </Card>
      </div>

      {/* Historical Performance Data Table */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Historical Performance Data</CardTitle>
          <CardDescription>Daily/Monthly values (mock data)</CardDescription>
        </CardHeader>
        <CardContent>
           {loading ? (
             <div className="space-y-2">
               <Skeleton className="h-8 w-full" />
               <Skeleton className="h-10 w-full" />
               <Skeleton className="h-10 w-full" />
               <Skeleton className="h-10 w-full" />
             </div>
           ) : error ? (
             <Alert variant="destructive">
               <Terminal className="h-4 w-4" />
               <AlertTitle>Error Loading Data</AlertTitle>
               <AlertDescription>{error}</AlertDescription>
             </Alert>
           ) : performanceData.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Portfolio Value</TableHead>
                  <TableHead className="text-right">Daily Return</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {performanceData.map((data) => (
                  <TableRow key={data.date}>
                    <TableCell>{data.date}</TableCell>
                    <TableCell className="text-right">${data.portfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    <TableCell className={`text-right ${data.dailyReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {(data.dailyReturn * 100).toFixed(2)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
           ) : (
             <p className="text-sm text-muted-foreground text-center py-4">No performance data available for this strategy.</p>
           )}
        </CardContent>
      </Card>
       {/* TODO: Add sections for strategy logic explanation, parameters, backtesting options, etc. */}
    </div>
  );
}

// Static paths generation if using Next.js SSG (optional for client-rendered)
// export async function generateStaticParams() {
//   return Object.keys(strategiesMeta).map((strategyId) => ({
//     strategyId: strategyId,
//   }));
// }


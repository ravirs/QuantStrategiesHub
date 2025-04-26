'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Briefcase, TrendingUp, BarChart, Activity } from 'lucide-react'; // Import icons
import React, { useState } from 'react';

// Define strategy types and list (same as on HomePage, consider moving to a shared location)
interface Strategy {
  id: string;
  name: string;
  description: string;
  path: string;
  tags: string[];
  icon: React.ElementType;
}

const allStrategies: Strategy[] = [
   { id: 'dogs-of-dow', name: 'Dogs of the Dow', description: 'Invests in the 10 highest dividend-yielding Dow stocks.', path: '/strategies/dogs-of-dow', tags: ['Value', 'Dividend'], icon: Briefcase },
   { id: 'faang', name: 'FAANG Momentum', description: 'Tracks momentum among top tech stocks (Facebook, Apple, Amazon, Netflix, Google).', path: '/strategies/faang', tags: ['Momentum', 'Tech'], icon: TrendingUp },
   { id: 'min-variance', name: 'Minimum Variance Portfolio', description: 'Constructs a portfolio with the lowest possible risk (variance).', path: '/strategies/min-variance', tags: ['Risk Management', 'Diversification'], icon: BarChart },
   { id: 'trend', name: 'Trend Following', description: 'Capitalizes on established market trends across asset classes.', path: '/strategies/trend', tags: ['Trend', 'Momentum'], icon: Activity },
   { id: 'seasonal', name: 'Seasonal Rotation', description: 'Exploits predictable seasonal patterns in asset returns.', path: '/strategies/seasonal', tags: ['Seasonality', 'Rotation'], icon: BarChart }, // Reusing BarChart, consider a Calendar icon if available
   { id: 'kelly', name: 'Kelly Optimal Growth', description: 'Determines optimal position sizing based on the Kelly Criterion.', path: '/strategies/kelly', tags: ['Risk Management', 'Position Sizing'], icon: TrendingUp }, // Reusing TrendingUp
];

export default function StrategiesPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStrategies = allStrategies.filter(strategy =>
    strategy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    strategy.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    strategy.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
         <h1 className="text-3xl font-bold">Trading Strategies</h1>
         <div className="w-full md:w-1/3">
             <Input
                type="search"
                placeholder="Search strategies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
             />
         </div>
      </div>

      {filteredStrategies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStrategies.map((strategy) => (
            <Card key={strategy.id} className="flex flex-col hover:shadow-lg transition-shadow">
               <CardHeader>
                 <div className="flex items-center mb-2">
                   <strategy.icon className="h-6 w-6 mr-3 text-accent flex-shrink-0" />
                   <CardTitle className="text-xl">{strategy.name}</CardTitle>
                 </div>
                 <CardDescription>{strategy.description}</CardDescription>
               </CardHeader>
               <CardContent className="flex-grow flex flex-col justify-between">
                 <div className="flex flex-wrap gap-2 mb-4">
                   {strategy.tags.map((tag) => (
                     <Badge key={tag} variant="secondary">{tag}</Badge>
                   ))}
                 </div>
                 <Link href={strategy.path} legacyBehavior passHref>
                   <a className="text-sm font-medium text-primary hover:underline mt-auto">
                     View Details →
                   </a>
                 </Link>
               </CardContent>
            </Card>
          ))}
        </div>
      ) : (
         <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">No strategies found matching '{searchTerm}'.</p>
         </div>
      )}
    </div>
  );
}

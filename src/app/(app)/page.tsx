'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, Minus, Briefcase, BarChart, Activity } from 'lucide-react';
import { getRealTimeQuotes, type StockQuote } from '@/services/market-data'; // Assuming this service exists

// Define strategy types and list
interface Strategy {
  id: string;
  name: string;
  description: string;
  path: string;
  tags: string[];
  icon: React.ElementType;
}

const strategies: Strategy[] = [
  { id: 'dogs-of-dow', name: 'Dogs of the Dow', description: 'Invests in the 10 highest dividend-yielding Dow stocks.', path: '/strategies/dogs-of-dow', tags: ['Value', 'Dividend'], icon: Briefcase },
  { id: 'faang', name: 'FAANG Momentum', description: 'Tracks momentum among top tech stocks (Facebook, Apple, Amazon, Netflix, Google).', path: '/strategies/faang', tags: ['Momentum', 'Tech'], icon: TrendingUp },
  { id: 'min-variance', name: 'Minimum Variance Portfolio', description: 'Constructs a portfolio with the lowest possible risk (variance).', path: '/strategies/min-variance', tags: ['Risk Management', 'Diversification'], icon: BarChart },
  { id: 'trend', name: 'Trend Following', description: 'Capitalizes on established market trends across asset classes.', path: '/strategies/trend', tags: ['Trend', 'Momentum'], icon: Activity },
  { id: 'seasonal', name: 'Seasonal Rotation', description: 'Exploits predictable seasonal patterns in asset returns.', path: '/strategies/seasonal', tags: ['Seasonality', 'Rotation'], icon: BarChart }, // Reusing BarChart, consider a Calendar icon if available
  { id: 'kelly', name: 'Kelly Optimal Growth', description: 'Determines optimal position sizing based on the Kelly Criterion.', path: '/strategies/kelly', tags: ['Risk Management', 'Position Sizing'], icon: TrendingUp }, // Reusing TrendingUp, consider a specific Kelly icon if needed
];

// Market Snapshot Symbols
const marketIndices = ['^GSPC', '^IXIC', '^DJI', 'BTC-USD', 'EURUSD=X']; // S&P 500, Nasdaq, Dow, Bitcoin, EUR/USD

export default function HomePage() {
  const [marketData, setMarketData] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketData = async () => {
      setLoading(true);
      setError(null);
      try {
        // TODO: Replace with actual real-time data fetching (e.g., WebSocket or polling Cloud Function)
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        const quotes = await getRealTimeQuotes(marketIndices);
        // Add a previous price for trend indication (mocked)
        const quotesWithTrend = quotes.map(q => ({
          ...q,
          prevPrice: q.price * (1 + (Math.random() - 0.5) * 0.02) // Simulate small change
        }));
        setMarketData(quotesWithTrend as (StockQuote & { prevPrice: number })[]);
      } catch (err) {
        console.error("Error fetching market data:", err);
        setError("Failed to load market data. Please try again later.");
        setMarketData([]); // Clear data on error
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
    // TODO: Implement real-time updates using WebSockets or periodic fetching
    // const intervalId = setInterval(fetchMarketData, 30000); // Example: Fetch every 30 seconds
    // return () => clearInterval(intervalId);
  }, []);

  const renderTrendIcon = (currentPrice: number, prevPrice: number) => {
    if (currentPrice > prevPrice) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (currentPrice < prevPrice) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const formatPrice = (price: number) => {
     // Basic formatting, adjust based on asset type (e.g., currencies)
     if (price < 10) return price.toFixed(4); // For Forex
     return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-4">QuantStrategies Hub</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Explore and analyze quantitative trading strategies.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Market Snapshot */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Market Snapshot</CardTitle>
            <CardDescription>Key market indicators</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(marketIndices.length)].map((_, i) => (
                   <div key={i} className="flex items-center justify-between">
                     <Skeleton className="h-4 w-1/4" />
                     <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-4 w-4" />
                  </div>
                ))}
              </div>
            ) : error ? (
                <p className="text-sm text-destructive">{error}</p>
            ) : marketData.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Symbol</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                     <TableHead className="text-right">Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {marketData.map((quote) => (
                    <TableRow key={quote.symbol}>
                      <TableCell className="font-medium">{quote.symbol}</TableCell>
                      <TableCell className="text-right">{formatPrice(quote.price)}</TableCell>
                      <TableCell className="flex justify-end">
                         {renderTrendIcon(quote.price, (quote as any).prevPrice)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
                 <p className="text-sm text-muted-foreground">No market data available.</p>
            )}
             {/* TODO: Add link/button to a dedicated market data page if needed */}
          </CardContent>
        </Card>

        {/* Strategies List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Trading Strategies</CardTitle>
            <CardDescription>Explore various quantitative strategies</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strategies.map((strategy) => (
              <Link href={strategy.path} key={strategy.id} legacyBehavior passHref>
                <a className="block p-4 border rounded-lg hover:shadow-md transition-shadow hover:bg-card/80">
                  <div className="flex items-center mb-2">
                     <strategy.icon className="h-5 w-5 mr-2 text-accent" />
                    <h3 className="text-lg font-semibold">{strategy.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{strategy.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {strategy.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </a>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
       {/* Optional: Add other sections like news, top movers, etc. */}
    </div>
  );
}

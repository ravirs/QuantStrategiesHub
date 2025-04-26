/**
 * Represents the historical performance data for a trading strategy.
 */
export interface StrategyPerformance {
    /**
     * The date for which the performance data is recorded.
     */
    date: string;
    /**
     * The portfolio value at the end of the day.
     */
    portfolioValue: number;
    /**
     * The daily return of the strategy.
     */
    dailyReturn: number;
}

/**
 * Asynchronously fetches historical performance data for a given trading strategy.
 *
 * @param strategyName The name of the trading strategy.
 * @returns A promise that resolves to an array of StrategyPerformance objects.
 */
export async function getStrategyData(strategyName: string): Promise<StrategyPerformance[]> {
    // TODO: Implement this by calling an API.
    // Mock strategy data
    const mockData: StrategyPerformance[] = [
        { date: '2024-01-01', portfolioValue: 100000, dailyReturn: 0.001 },
        { date: '2024-01-02', portfolioValue: 100100, dailyReturn: 0.0005 },
        { date: '2024-01-03', portfolioValue: 100150, dailyReturn: -0.002 },
    ];

    return mockData;
}

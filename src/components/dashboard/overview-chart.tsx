'use client';

import { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { format, subDays, eachDayOfInterval, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

type DailyRevenue = {
  date: string;
  total: number;
};

type OverviewChartProps = {
  data: { issued_at: string; amount: number }[];
};

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

export function OverviewChart({ data }: OverviewChartProps) {
  const chartData = useMemo(() => {
    const today = new Date();
    const last7Days = eachDayOfInterval({
      start: subDays(today, 6),
      end: today,
    });

    const dailyRevenueMap = new Map<string, number>();

    // Initialize all last 7 days with 0 revenue
    last7Days.forEach(day => {
      dailyRevenueMap.set(format(day, 'yyyy-MM-dd'), 0);
    });

    // Sum up revenue for each day from the fetched data
    data.forEach(invoice => {
      const day = format(parseISO(invoice.issued_at), 'yyyy-MM-dd');
      if (dailyRevenueMap.has(day)) {
        dailyRevenueMap.set(day, (dailyRevenueMap.get(day) ?? 0) + invoice.amount);
      }
    });

    // Convert map to array and format for the chart
    const formattedData: DailyRevenue[] = [];
    dailyRevenueMap.forEach((total, date) => {
        formattedData.push({ date: format(parseISO(date), "MMM d"), total });
    });
    
    // Ensure the data is sorted by date
    return formattedData.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  }, [data]);

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData}>
        <XAxis
          dataKey="date"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `Rp${Number(value) / 1000}k`}
        />
        <Tooltip 
            cursor={{ fill: 'hsl(var(--muted))' }}
            contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
            formatter={(value: number) => formatRupiah(value)}
        />
        <Bar
          dataKey="total"
          fill="hsl(var(--primary))"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

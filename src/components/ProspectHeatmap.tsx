import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";

interface Prospect {
  company_name: string;
  industry: string;
  location: string;
  size: string;
  contact_name: string;
  title: string;
  email: string;
}

interface ProspectHeatmapProps {
  prospects: Prospect[];
}

export const ProspectHeatmap = ({ prospects }: ProspectHeatmapProps) => {
  const locationData = useMemo(() => {
    const locationCounts = prospects.reduce((acc, prospect) => {
      const location = prospect.location;
      acc[location] = (acc[location] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(locationCounts)
      .map(([location, count]) => ({
        location,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Show top 10 locations
  }, [prospects]);

  // Generate color based on concentration (darker = more prospects)
  const getColor = (count: number, maxCount: number) => {
    const intensity = count / maxCount;
    const hue = 240; // Blue hue
    const saturation = 70;
    const lightness = 70 - intensity * 40; // Darker for higher counts
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  const maxCount = Math.max(...locationData.map(d => d.count));

  if (prospects.length === 0) {
    return null;
  }

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={locationData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis 
            type="number" 
            className="text-xs"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <YAxis 
            type="category" 
            dataKey="location" 
            className="text-xs"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
              color: 'hsl(var(--foreground))',
            }}
            formatter={(value: number) => [`${value} prospects`, 'Count']}
          />
          <Legend 
            wrapperStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Bar 
            dataKey="count" 
            name="Prospect Concentration"
            radius={[0, 4, 4, 0]}
          >
            {locationData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.count, maxCount)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

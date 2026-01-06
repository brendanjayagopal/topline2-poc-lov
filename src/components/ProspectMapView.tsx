import { useMemo } from "react";

interface Prospect {
  company_name: string;
  industry: string;
  location: string;
  size: string;
  contact_name: string;
  title: string;
  email: string;
}

interface ProspectMapViewProps {
  prospects: Prospect[];
}

export const ProspectMapView = ({ prospects }: ProspectMapViewProps) => {
  // Simplified coordinate mapping for NYC metro area locations
  const locationCoordinates: Record<string, { x: number; y: number }> = {
    "Manhattan": { x: 450, y: 380 },
    "Brooklyn": { x: 480, y: 450 },
    "Queens": { x: 520, y: 420 },
    "Bronx": { x: 460, y: 340 },
    "Staten Island": { x: 380, y: 520 },
    "Jersey City": { x: 380, y: 400 },
    "Newark": { x: 320, y: 380 },
    "Hoboken": { x: 390, y: 390 },
    "Long Island City": { x: 510, y: 400 },
    "Williamsburg": { x: 490, y: 430 },
    "Flushing": { x: 560, y: 400 },
    "Yonkers": { x: 430, y: 310 },
    "White Plains": { x: 480, y: 260 },
    "New Rochelle": { x: 520, y: 290 },
    "Mount Vernon": { x: 490, y: 310 },
  };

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
        coords: locationCoordinates[location] || { x: 450, y: 400 }, // Default to Manhattan center
      }))
      .sort((a, b) => b.count - a.count);
  }, [prospects]);

  const maxCount = Math.max(...locationData.map(d => d.count), 1);

  if (prospects.length === 0) {
    return null;
  }

  return (
    <div className="w-full h-[500px] flex items-center justify-center bg-muted/20 rounded-lg p-4">
      <svg viewBox="0 0 800 700" className="w-full h-full">
        {/* NYC Metro Area Outline */}
        <g className="fill-muted stroke-border" strokeWidth="2">
          {/* Hudson River */}
          <path d="M 300 200 Q 350 300 380 500 L 360 520 Q 330 320 280 220 Z" className="fill-primary/10" />
          
          {/* Manhattan */}
          <path d="M 430 320 L 460 320 L 470 450 L 440 450 Z" />
          
          {/* Brooklyn */}
          <path d="M 440 450 L 470 450 L 520 480 L 510 520 L 450 500 Z" />
          
          {/* Queens */}
          <path d="M 470 380 L 570 360 L 580 460 L 520 480 L 470 450 Z" />
          
          {/* Bronx */}
          <path d="M 430 280 L 480 260 L 490 330 L 460 320 L 430 320 Z" />
          
          {/* Staten Island */}
          <path d="M 340 500 L 390 490 L 420 540 L 380 560 Z" />
          
          {/* New Jersey cities */}
          <path d="M 280 340 L 360 340 L 380 420 L 300 420 Z" />
        </g>

        {/* Location markers */}
        {locationData.map((data, index) => {
          const radius = 8 + (data.count / maxCount) * 30;
          const opacity = 0.3 + (data.count / maxCount) * 0.6;
          
          return (
            <g key={index}>
              {/* Outer glow */}
              <circle
                cx={data.coords.x}
                cy={data.coords.y}
                r={radius + 8}
                className="fill-primary"
                opacity={opacity * 0.3}
              />
              {/* Main circle */}
              <circle
                cx={data.coords.x}
                cy={data.coords.y}
                r={radius}
                className="fill-primary stroke-background"
                strokeWidth="2"
                opacity={opacity}
              >
                <title>{`${data.location}: ${data.count} prospects`}</title>
              </circle>
              {/* Center dot */}
              <circle
                cx={data.coords.x}
                cy={data.coords.y}
                r={3}
                className="fill-background"
              />
            </g>
          );
        })}

        {/* Legend */}
        <g transform="translate(620, 30)">
          <text className="fill-foreground text-xs font-semibold" y="0">Prospect Count</text>
          <circle cx="20" cy="25" r="8" className="fill-primary" opacity="0.4" />
          <text className="fill-muted-foreground text-xs" x="35" y="30">Low</text>
          <circle cx="20" cy="50" r="18" className="fill-primary" opacity="0.7" />
          <text className="fill-muted-foreground text-xs" x="45" y="55">Medium</text>
          <circle cx="20" cy="85" r="28" className="fill-primary" opacity="0.9" />
          <text className="fill-muted-foreground text-xs" x="55" y="90">High</text>
        </g>

        {/* Title */}
        <text 
          x="400" 
          y="30" 
          textAnchor="middle" 
          className="fill-foreground text-lg font-bold"
        >
          NYC Metro Area - Prospect Distribution
        </text>
      </svg>
    </div>
  );
};

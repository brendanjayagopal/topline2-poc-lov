import { Building2, Users, Globe, DollarSign, MapPin, Calendar, TrendingUp, Briefcase } from "lucide-react";
import { useMemo } from "react";

interface QuickStatsProps {
  research: string;
  accountName: string;
  website?: string;
  industry?: string;
}

interface ExtractedStat {
  label: string;
  value: string;
  icon: React.ReactNode;
}

export function QuickStats({ research, accountName, website, industry }: QuickStatsProps) {
  const stats = useMemo(() => {
    const extractedStats: ExtractedStat[] = [];
    const text = research.toLowerCase();

    // Extract company size/employees
    const employeePatterns = [
      /(\d{1,3}(?:,\d{3})*(?:\+)?)\s*(?:employees|staff|workers|team members)/i,
      /(?:employs?|has|with)\s*(?:approximately|about|around|over|more than)?\s*(\d{1,3}(?:,\d{3})*(?:\+)?)\s*(?:employees|people|staff)/i,
      /(?:team of|workforce of)\s*(\d{1,3}(?:,\d{3})*(?:\+)?)/i,
      /(\d{1,3}(?:,\d{3})*)\s*-\s*(\d{1,3}(?:,\d{3})*)\s*employees/i,
    ];
    
    for (const pattern of employeePatterns) {
      const match = research.match(pattern);
      if (match) {
        const value = match[2] ? `${match[1]}-${match[2]}` : match[1];
        extractedStats.push({
          label: "Employees",
          value: value.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,'),
          icon: <Users className="h-4 w-4" />,
        });
        break;
      }
    }

    // Extract funding/revenue
    const fundingPatterns = [
      /\$(\d+(?:\.\d+)?)\s*(million|billion|M|B)\s*(?:in\s+)?(?:funding|raised|investment|series|revenue)/i,
      /raised\s*\$(\d+(?:\.\d+)?)\s*(million|billion|M|B)/i,
      /(?:funding|valuation|revenue)\s*(?:of\s*)?\$(\d+(?:\.\d+)?)\s*(million|billion|M|B)/i,
      /\$(\d+(?:\.\d+)?)(M|B)\s*(?:valuation|funding|raised)/i,
    ];
    
    for (const pattern of fundingPatterns) {
      const match = research.match(pattern);
      if (match) {
        const amount = match[1];
        const unit = match[2].toUpperCase().startsWith('B') ? 'B' : 'M';
        extractedStats.push({
          label: "Funding",
          value: `$${amount}${unit}`,
          icon: <DollarSign className="h-4 w-4" />,
        });
        break;
      }
    }

    // Extract founding year
    const foundedPatterns = [
      /(?:founded|established|started|launched)\s*(?:in\s*)?(\d{4})/i,
      /since\s*(\d{4})/i,
      /(\d{4})\s*(?:founding|establishment)/i,
    ];
    
    for (const pattern of foundedPatterns) {
      const match = research.match(pattern);
      if (match && parseInt(match[1]) >= 1900 && parseInt(match[1]) <= new Date().getFullYear()) {
        extractedStats.push({
          label: "Founded",
          value: match[1],
          icon: <Calendar className="h-4 w-4" />,
        });
        break;
      }
    }

    // Extract headquarters location
    const locationPatterns = [
      /(?:headquartered|based|located)\s*(?:in|at)\s*([A-Z][a-zA-Z\s]+(?:,\s*[A-Z]{2})?)/,
      /headquarters?\s*(?:in|:)\s*([A-Z][a-zA-Z\s]+(?:,\s*[A-Z]{2})?)/i,
      /([A-Z][a-zA-Z]+(?:,\s*[A-Z]{2}))\s*-?\s*based/,
    ];
    
    for (const pattern of locationPatterns) {
      const match = research.match(pattern);
      if (match) {
        let location = match[1].trim();
        // Limit length and clean up
        if (location.length > 25) {
          location = location.substring(0, 25).trim();
        }
        // Remove trailing common words
        location = location.replace(/\s+(and|the|a|is|are|has|have)$/i, '').trim();
        if (location.length >= 3) {
          extractedStats.push({
            label: "HQ",
            value: location,
            icon: <MapPin className="h-4 w-4" />,
          });
          break;
        }
      }
    }

    // Add industry if provided
    if (industry) {
      extractedStats.push({
        label: "Industry",
        value: industry.length > 20 ? industry.substring(0, 20) + "..." : industry,
        icon: <Briefcase className="h-4 w-4" />,
      });
    }

    // Add website if provided
    if (website) {
      const cleanUrl = website.replace(/^https?:\/\//, '').replace(/\/$/, '');
      extractedStats.push({
        label: "Website",
        value: cleanUrl.length > 25 ? cleanUrl.substring(0, 25) + "..." : cleanUrl,
        icon: <Globe className="h-4 w-4" />,
      });
    }

    // Extract market position indicators
    const marketPatterns = [
      /(?:market\s+)?leader\s+in/i,
      /(?:#|number)\s*(\d+)\s+(?:in|player|provider)/i,
      /leading\s+(?:provider|company|platform)/i,
    ];
    
    for (const pattern of marketPatterns) {
      const match = research.match(pattern);
      if (match) {
        extractedStats.push({
          label: "Position",
          value: match[1] ? `#${match[1]} Player` : "Market Leader",
          icon: <TrendingUp className="h-4 w-4" />,
        });
        break;
      }
    }

    return extractedStats.slice(0, 6); // Max 6 stats
  }, [research, website, industry]);

  if (stats.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 p-4 rounded-lg bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/20">
      <div className="flex items-center gap-2 mb-3">
        <Building2 className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Quick Stats: {accountName}</h3>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stats.map((stat, index) => (
          <div 
            key={index}
            className="flex items-center gap-2 p-2 rounded-md bg-background/60 border border-border/50"
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              {stat.icon}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                {stat.label}
              </p>
              <p className="text-sm font-semibold text-foreground truncate" title={stat.value}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

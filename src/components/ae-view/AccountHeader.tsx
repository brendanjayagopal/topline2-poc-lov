import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Factory, Search, MessageCircle } from "lucide-react";
import { FARMERS_DOG_ACCOUNT } from "@/lib/sample-data";

interface AccountHeaderProps {
  onResearch: () => void;
  onChat: () => void;
  isResearching: boolean;
}

export function AccountHeader({ onResearch, onChat, isResearching }: AccountHeaderProps) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img 
                src={FARMERS_DOG_ACCOUNT.logoUrl} 
                alt={`${FARMERS_DOG_ACCOUNT.name} logo`}
                className="h-12 w-auto"
              />
              <div>
                <h2 className="text-2xl font-bold text-foreground">{FARMERS_DOG_ACCOUNT.name}</h2>
                <p className="text-sm text-muted-foreground">Account Overview</p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={`https://${FARMERS_DOG_ACCOUNT.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {FARMERS_DOG_ACCOUNT.website}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Factory className="h-4 w-4 text-muted-foreground" />
                <span className="text-foreground">{FARMERS_DOG_ACCOUNT.industry}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
                  {FARMERS_DOG_ACCOUNT.subIndustry}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={onResearch}
              disabled={isResearching}
            >
              <Search className="h-4 w-4 mr-2" />
              {isResearching ? "Researching..." : "Research this account"}
            </Button>
            <Button onClick={onChat}>
              <MessageCircle className="h-4 w-4 mr-2" />
              Chat with AI Researcher
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

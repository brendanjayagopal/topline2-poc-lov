import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TabConfig {
  id: string;
  label: string;
  value: string;
  content: React.ReactNode;
}

interface DraggableTabsProps {
  tabs: TabConfig[];
  defaultValue?: string;
  className?: string;
}

export const DraggableTabs = ({ tabs, defaultValue, className }: DraggableTabsProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  
  const [activeTab, setActiveTab] = useState(() => {
    // Priority: URL param > defaultValue > first tab
    const validValues = new Set(tabs.map((t) => t.value));
    if (tabFromUrl && validValues.has(tabFromUrl)) return tabFromUrl;
    return defaultValue || tabs[0]?.value;
  });

  // Keep active tab valid when tabs change or URL param changes
  useEffect(() => {
    const values = new Set(tabs.map((t) => t.value));
    if (tabFromUrl && values.has(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    } else if (!activeTab || !values.has(activeTab)) {
      setActiveTab(defaultValue || tabs[0]?.value);
    }
  }, [activeTab, defaultValue, tabs, tabFromUrl]);

  // Update URL when tab changes (without adding to history on every tab switch)
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab }, { replace: true });
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className={className}>
      <div className="border-b bg-background px-8 pt-4">
        <TabsList className="w-full justify-start">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.value} className="px-6">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.value} className="h-full m-0 p-0">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
};

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { 
  BarChart3, 
  Users, 
  Target, 
  TrendingUp, 
  FileText, 
  Settings, 
  ArrowRight,
  Calendar,
  Zap,
  Star,
  Activity,
  Search,
  Mail,
  UserCheck
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface RecentActivity {
  id: string;
  type: 'research' | 'account_research' | 'activity' | 'outreach';
  title: string;
  created_at: string;
  icon: 'search' | 'building' | 'activity' | 'mail';
}

interface DashboardMetrics {
  totalResearchSessions: number;
  totalProspects: number;
  totalStages: number;
  totalAccountResearch: number;
  favoriteReports: number;
  recentActivities: RecentActivity[];
  prospectsByIndustry: Array<{ name: string; value: number }>;
  researchByDay: Array<{ day: string; count: number }>;
  aiGenerations: {
    total: number;
    today: number;
    thisWeek: number;
    successRate: number;
  };
}

export function DashboardContent() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Calculate date ranges for AI usage
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const [
        sessionsResult,
        prospectsResult,
        stagesResult,
        accountResearchResult,
        recentSessionsResult,
        recentAccountResearchResult,
        recentActivitiesResult,
        recentOutreachResult,
        prospectIndustryResult,
        aiUsageAllResult,
        aiUsageTodayResult,
        aiUsageWeekResult,
      ] = await Promise.all([
        supabase.from("market_research_sessions").select("id, is_favorite", { count: "exact" }),
        supabase.from("prospects").select("id", { count: "exact" }),
        supabase.from("stage_configurations").select("id", { count: "exact" }),
        supabase.from("account_research").select("id", { count: "exact" }),
        supabase
          .from("market_research_sessions")
          .select("id, prompt, created_at, custom_name")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("account_research")
          .select("id, account_name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("ae_activities")
          .select("id, activity_type, outreach_card_name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("custom_outreaches")
          .select("id, name, account_name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase.from("prospects").select("industry"),
        supabase.from("ai_usage_tracking").select("id, success", { count: "exact" }),
        supabase.from("ai_usage_tracking").select("id", { count: "exact" }).gte("created_at", today.toISOString()),
        supabase.from("ai_usage_tracking").select("id", { count: "exact" }).gte("created_at", weekAgo.toISOString()),
      ]);

      const favoriteSessions = sessionsResult.data?.filter(s => s.is_favorite) || [];

      // Combine all activities into a single array
      const allActivities: RecentActivity[] = [];

      recentSessionsResult.data?.forEach(session => {
        allActivities.push({
          id: session.id,
          type: 'research',
          title: session.custom_name || session.prompt.slice(0, 60) + (session.prompt.length > 60 ? '...' : ''),
          created_at: session.created_at,
          icon: 'search',
        });
      });

      recentAccountResearchResult.data?.forEach(research => {
        allActivities.push({
          id: research.id,
          type: 'account_research',
          title: `Account Research: ${research.account_name}`,
          created_at: research.created_at,
          icon: 'building',
        });
      });

      recentActivitiesResult.data?.forEach(activity => {
        allActivities.push({
          id: activity.id,
          type: 'activity',
          title: `${activity.activity_type}: ${activity.outreach_card_name}`,
          created_at: activity.created_at,
          icon: 'activity',
        });
      });

      recentOutreachResult.data?.forEach(outreach => {
        allActivities.push({
          id: outreach.id,
          type: 'outreach',
          title: `Outreach: ${outreach.name} (${outreach.account_name})`,
          created_at: outreach.created_at,
          icon: 'mail',
        });
      });

      // Sort by created_at and take top 5
      const recentActivities = allActivities
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      const industryMap = new Map<string, number>();
      prospectIndustryResult.data?.forEach(p => {
        const count = industryMap.get(p.industry) || 0;
        industryMap.set(p.industry, count + 1);
      });
      const prospectsByIndustry = Array.from(industryMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

      const last7Days = recentSessionsResult.data?.reduce((acc, session) => {
        const day = format(new Date(session.created_at), "EEE");
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const researchByDay = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => ({
        day,
        count: last7Days[day] || 0,
      }));

      // Calculate AI usage metrics
      const totalAiGenerations = aiUsageAllResult.count || 0;
      const successfulGenerations = aiUsageAllResult.data?.filter(d => d.success).length || 0;
      const successRate = totalAiGenerations > 0 
        ? Math.round((successfulGenerations / totalAiGenerations) * 100) 
        : 100;

      setMetrics({
        totalResearchSessions: sessionsResult.count || 0,
        totalProspects: prospectsResult.count || 0,
        totalStages: stagesResult.count || 0,
        totalAccountResearch: accountResearchResult.count || 0,
        favoriteReports: favoriteSessions.length,
        recentActivities,
        prospectsByIndustry,
        researchByDay,
        aiGenerations: {
          total: totalAiGenerations,
          today: aiUsageTodayResult.count || 0,
          thisWeek: aiUsageWeekResult.count || 0,
          successRate,
        },
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const CHART_COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  const quickActions = [
    {
      title: "Market Research",
      description: "Run AI-powered market analysis and prospect discovery",
      icon: Search,
      path: "/workspace?tab=research2",
      color: "bg-chart-1/10 text-chart-1",
    },
    {
      title: "Research Config",
      description: "Customize AI prompts and model settings",
      icon: Settings,
      path: "/market-research/config",
      color: "bg-chart-5/10 text-chart-5",
    },
    {
      title: "Campaign Config",
      description: "Configure email stages and outreach sequences",
      icon: Mail,
      path: "/workspace?tab=campaigns",
      color: "bg-chart-2/10 text-chart-2",
    },
    {
      title: "Knowledge Base",
      description: "Add documents and other knowledge sources as proprietary context for AI",
      icon: FileText,
      path: "/workspace?tab=knowledge",
      color: "bg-chart-3/10 text-chart-3",
    },
  ];

  if (isLoading) {
    return (
      <div className="container mx-auto p-8 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales Ops Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your sales operations.
          </p>
        </div>
        <Button onClick={() => navigate("/workspace?tab=research2")} className="gap-2">
          <Zap className="h-4 w-4" />
          New Research
        </Button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-8 translate-x-8" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Research Sessions
            </CardTitle>
            <FileText className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.totalResearchSessions || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Star className="inline h-3 w-3 mr-1 text-amber-500" />
              {metrics?.favoriteReports || 0} favorites
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-chart-2/5 rounded-full -translate-y-8 translate-x-8" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Prospects
            </CardTitle>
            <Users className="h-5 w-5 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.totalProspects || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all research sessions
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-chart-3/5 rounded-full -translate-y-8 translate-x-8" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Campaign Stages
            </CardTitle>
            <Target className="h-5 w-5 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.totalStages || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Configured outreach stages
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-chart-4/5 rounded-full -translate-y-8 translate-x-8" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              AI Generations
            </CardTitle>
            <Zap className="h-5 w-5 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.aiGenerations?.total || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <TrendingUp className="inline h-3 w-3 mr-1 text-emerald-500" />
              {metrics?.aiGenerations?.today || 0} today • {metrics?.aiGenerations?.thisWeek || 0} this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Card 
              key={action.title}
              className="cursor-pointer hover:shadow-md transition-all hover:border-primary/50 group"
              onClick={() => navigate(action.path)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${action.color}`}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Charts and Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Prospects by Industry Chart */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Prospects by Industry</CardTitle>
            <CardDescription>Top 5 industries from your research</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics?.prospectsByIndustry && metrics.prospectsByIndustry.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={metrics.prospectsByIndustry}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {metrics.prospectsByIndustry.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--popover))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                No prospect data yet
              </div>
            )}
            {metrics?.prospectsByIndustry && metrics.prospectsByIndustry.length > 0 && (
              <div className="mt-4 space-y-2">
                {metrics.prospectsByIndustry.slice(0, 3).map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: CHART_COLORS[index] }}
                      />
                      <span className="text-muted-foreground truncate max-w-[120px]">{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <CardDescription>Your latest activity</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics?.recentActivities && metrics.recentActivities.length > 0 ? (
              <div className="space-y-3">
                {metrics.recentActivities.map((activity) => {
                  const IconComponent = activity.icon === 'search' ? Search 
                    : activity.icon === 'building' ? BarChart3 
                    : activity.icon === 'mail' ? Mail 
                    : Activity;
                  
                  const getActivityPath = () => {
                    switch (activity.type) {
                      case 'research':
                        return `/workspace?tab=research2&sessionId=${activity.id}`;
                      case 'account_research':
                      case 'activity':
                      case 'outreach':
                        return '/workspace?tab=ae-view';
                      default:
                        return '/workspace?tab=dashboard';
                    }
                  };
                  
                  return (
                    <div 
                      key={`${activity.type}-${activity.id}`}
                      className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer group"
                      onClick={() => navigate(getActivityPath())}
                    >
                      <div className="p-2 rounded-lg bg-primary/10">
                        <IconComponent className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                          {activity.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-muted-foreground">
                <Activity className="h-10 w-10 mb-3 opacity-50" />
                <p className="text-sm">No activity yet</p>
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={() => navigate("/workspace?tab=research2")}
                  className="mt-2"
                >
                  Start your first research
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Getting Started / Tips Section */}
      <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-chart-3/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-full bg-primary/10">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">Get the Most from TopLine</h3>
              <p className="text-muted-foreground mt-1">
                Use Market Research to discover prospects, configure Campaign Stages for automated outreach, 
                and leverage the AE Experience for personalized account engagement.
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => navigate("/workspace?tab=research2")}
              className="gap-2 shrink-0"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

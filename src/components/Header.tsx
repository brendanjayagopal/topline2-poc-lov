import { Search, Plus, MessageSquare, Bell, ChevronDown, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

export function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const userInitials = user?.email
    ? user.email.substring(0, 2).toUpperCase()
    : "U";

  return (
    <header className="h-16 border-b border-border bg-background flex items-center">
      {/* Logo - matches sidebar width */}
      <div 
        className="w-64 flex items-center shrink-0 px-6 border-r border-border cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => navigate("/workspace?tab=dashboard")}
      >
        <Logo size="lg" />
      </div>

      {/* Search Bar and Actions */}
      <div className="flex-1 flex items-center justify-between gap-6 px-6">
        <div className="flex-1 max-w-xl relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search all of TopLine"
            className="pl-10 bg-muted/50 border-border"
          />
        </div>
        {/* Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Button className="gap-2" onClick={() => navigate("/workspace?tab=research2")}>
            <Plus className="w-4 h-4" />
            Quick Create
          </Button>

          <button className="p-2 hover:bg-muted rounded-lg transition-colors">
            <MessageSquare className="w-5 h-5 text-muted-foreground" />
          </button>

          <button className="p-2 hover:bg-muted rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-muted-foreground" />
          </button>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 hover:bg-muted rounded-lg transition-colors px-2 py-1.5">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-muted text-muted-foreground text-sm">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="text-muted-foreground text-sm">
                {user?.email}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={signOut} className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

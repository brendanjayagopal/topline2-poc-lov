import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUpDown, ArrowUp, ArrowDown, Search, ChevronLeft, ChevronRight, Download, Star, Phone, Mail, ChevronDown, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
}

interface Prospect {
  company_name: string;
  industry: string;
  location: string;
  size: string;
  contact_name: string;
  title: string;
  email: string;
  lead_score: number;
  contacts?: Contact[];
}

interface ProspectTableProps {
  prospects: Prospect[];
}

type SortField = keyof Omit<Prospect, 'contacts'> | null;
type SortDirection = "asc" | "desc";

// Calculate star rating based on percentile ranking within the dataset
const getStarRating = (score: number, allScores: number[]): number => {
  if (allScores.length === 0) return 3;
  
  const sortedScores = [...allScores].sort((a, b) => b - a);
  const rank = sortedScores.findIndex(s => s === score);
  const percentile = (rank / sortedScores.length) * 100;
  
  if (percentile < 20) return 5;      // Top 20%
  if (percentile < 40) return 4;      // Next 20%
  if (percentile < 60) return 3;      // Middle 20%
  if (percentile < 80) return 2;      // Next 20%
  return 1;                            // Bottom 20%
};

// Star rating display component
const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={cn(
          "h-4 w-4",
          star <= rating 
            ? "fill-yellow-400 text-yellow-400" 
            : "text-muted-foreground/30"
        )}
      />
    ))}
  </div>
);

export const ProspectTable = ({ prospects }: ProspectTableProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [sizeFilter, setSizeFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("lead_score");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [selectedProspects, setSelectedProspects] = useState<Set<number>>(new Set());
  const [isFilterOpen, setIsFilterOpen] = useState(true);

  // Get all lead scores for percentile calculation
  const allLeadScores = useMemo(() => {
    return prospects.map(p => p.lead_score);
  }, [prospects]);

  // Extract unique values for filters
  const uniqueIndustries = useMemo(() => {
    return Array.from(new Set(prospects.map(p => p.industry))).sort();
  }, [prospects]);

  const uniqueLocations = useMemo(() => {
    return Array.from(new Set(prospects.map(p => p.location))).sort();
  }, [prospects]);

  const uniqueSizes = useMemo(() => {
    return Array.from(new Set(prospects.map(p => p.size))).sort();
  }, [prospects]);

  // Filter and sort prospects
  const filteredAndSortedProspects = useMemo(() => {
    let filtered = prospects;

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => {
        const basicMatch = p.company_name.toLowerCase().includes(query) ||
          p.industry.toLowerCase().includes(query) ||
          p.location.toLowerCase().includes(query) ||
          p.size.toLowerCase().includes(query) ||
          p.contact_name.toLowerCase().includes(query) ||
          p.title.toLowerCase().includes(query) ||
          p.email.toLowerCase().includes(query);
        
        // Also search through contacts array
        const contactsMatch = p.contacts?.some(c => 
          c.name.toLowerCase().includes(query) ||
          c.title.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query) ||
          c.phone.toLowerCase().includes(query)
        );
        
        return basicMatch || contactsMatch;
      });
    }

    // Apply dropdown filters
    if (industryFilter !== "all") {
      filtered = filtered.filter(p => p.industry === industryFilter);
    }

    if (locationFilter !== "all") {
      filtered = filtered.filter(p => p.location === locationFilter);
    }

    if (sizeFilter !== "all") {
      filtered = filtered.filter(p => p.size === sizeFilter);
    }

    // Apply sorting
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];
        
        // Handle numeric comparison for lead_score
        if (sortField === "lead_score") {
          const comparison = (aValue as number) - (bValue as number);
          return sortDirection === "asc" ? comparison : -comparison;
        }
        
        // String comparison for other fields
        const comparison = String(aValue).localeCompare(String(bValue));
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [prospects, searchQuery, industryFilter, locationFilter, sizeFilter, sortField, sortDirection]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredAndSortedProspects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProspects = filteredAndSortedProspects.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, industryFilter, locationFilter, sizeFilter]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // New field, default to descending for lead_score, ascending for others
      setSortField(field);
      setSortDirection(field === "lead_score" ? "desc" : "asc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    return sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setIndustryFilter("all");
    setLocationFilter("all");
    setSizeFilter("all");
    setSortField("lead_score");
    setSortDirection("desc");
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Bulk selection handlers
  const toggleSelectAll = () => {
    if (selectedProspects.size === paginatedProspects.length) {
      // Deselect all on current page
      const newSelected = new Set(selectedProspects);
      paginatedProspects.forEach((_, idx) => {
        newSelected.delete(startIndex + idx);
      });
      setSelectedProspects(newSelected);
    } else {
      // Select all on current page
      const newSelected = new Set(selectedProspects);
      paginatedProspects.forEach((_, idx) => {
        newSelected.add(startIndex + idx);
      });
      setSelectedProspects(newSelected);
    }
  };

  const toggleSelectProspect = (index: number) => {
    const newSelected = new Set(selectedProspects);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedProspects(newSelected);
  };

  const clearSelection = () => {
    setSelectedProspects(new Set());
  };

  const isAllPageSelected = paginatedProspects.length > 0 && 
    paginatedProspects.every((_, idx) => selectedProspects.has(startIndex + idx));

  const isSomePageSelected = paginatedProspects.some((_, idx) => selectedProspects.has(startIndex + idx));

  const handleBulkExportCSV = () => {
    if (selectedProspects.size === 0) {
      toast.error("No prospects selected");
      return;
    }

    const selectedProspectData = Array.from(selectedProspects)
      .map(index => filteredAndSortedProspects[index])
      .filter(Boolean);

    const headers = ["Lead Score", "Company Name", "Industry", "Location", "Size", "Contact 1 Name", "Contact 1 Title", "Contact 1 Email", "Contact 1 Phone", "Contact 2 Name", "Contact 2 Title", "Contact 2 Email", "Contact 2 Phone", "Contact 3 Name", "Contact 3 Title", "Contact 3 Email", "Contact 3 Phone"];
    const csvContent = [
      headers.join(","),
      ...selectedProspectData.map(p => {
        const contacts = p.contacts && p.contacts.length > 0 ? p.contacts : [{ name: p.contact_name, title: p.title, email: p.email, phone: '' }];
        return [
          p.lead_score,
          `"${p.company_name}"`,
          `"${p.industry}"`,
          `"${p.location}"`,
          `"${p.size}"`,
          `"${contacts[0]?.name || ''}"`,
          `"${contacts[0]?.title || ''}"`,
          `"${contacts[0]?.email || ''}"`,
          `"${contacts[0]?.phone || ''}"`,
          `"${contacts[1]?.name || ''}"`,
          `"${contacts[1]?.title || ''}"`,
          `"${contacts[1]?.email || ''}"`,
          `"${contacts[1]?.phone || ''}"`,
          `"${contacts[2]?.name || ''}"`,
          `"${contacts[2]?.title || ''}"`,
          `"${contacts[2]?.email || ''}"`,
          `"${contacts[2]?.phone || ''}"`,
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selected_prospects_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(`Exported ${selectedProspects.size} selected prospects to CSV`);
  };

  const hasActiveFilters = searchQuery || industryFilter !== "all" || locationFilter !== "all" || sizeFilter !== "all";

  return (
    <div className="space-y-4">
      {/* Bulk Actions Bar */}
      {selectedProspects.size > 0 && (
        <div className="bg-muted rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">
              {selectedProspects.size} prospect{selectedProspects.size !== 1 ? 's' : ''} selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleBulkExportCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export Selected
            </Button>
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <div className="flex items-center justify-between">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Search & Filters
              <ChevronDown className={cn("h-4 w-4 transition-transform", isFilterOpen && "rotate-180")} />
            </Button>
          </CollapsibleTrigger>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          )}
        </div>
        
        <CollapsibleContent className="space-y-4 pt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search prospects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {uniqueIndustries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {uniqueLocations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sizeFilter} onValueChange={setSizeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sizes</SelectItem>
                {uniqueSizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Results count and pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            {filteredAndSortedProspects.length > 0 ? (
              <>
                Showing {startIndex + 1}-{Math.min(endIndex, filteredAndSortedProspects.length)} of {filteredAndSortedProspects.length} prospects
                {hasActiveFilters && ` (filtered from ${prospects.length} total)`}
              </>
            ) : (
              `0 prospects ${hasActiveFilters ? '(filtered)' : ''}`
            )}
          </p>
          <Select value={itemsPerPage.toString()} onValueChange={(value) => {
            setItemsPerPage(Number(value));
            setCurrentPage(1);
          }}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="20">20 per page</SelectItem>
              <SelectItem value="50">50 per page</SelectItem>
              <SelectItem value="100">100 per page</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Prospects Table */}
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={isAllPageSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all on page"
                  className={isSomePageSelected && !isAllPageSelected ? "data-[state=checked]:bg-primary" : ""}
                />
              </TableHead>
              <TableHead className="w-[180px]">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => handleSort("lead_score")}
                >
                  Lead Score
                  {getSortIcon("lead_score")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => handleSort("company_name")}
                >
                  Company Name
                  {getSortIcon("company_name")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => handleSort("industry")}
                >
                  Industry
                  {getSortIcon("industry")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => handleSort("location")}
                >
                  Location
                  {getSortIcon("location")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => handleSort("size")}
                >
                  Size
                  {getSortIcon("size")}
                </Button>
              </TableHead>
              <TableHead className="min-w-[300px]">
                <span className="text-sm font-medium">Contacts</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProspects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {filteredAndSortedProspects.length === 0 ? 'No prospects match your filters' : 'No prospects on this page'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedProspects.map((prospect, idx) => {
                const globalIndex = startIndex + idx;
                const starRating = getStarRating(prospect.lead_score, allLeadScores);
                return (
                  <TableRow 
                    key={globalIndex}
                    className={selectedProspects.has(globalIndex) ? "bg-muted/50" : ""}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedProspects.has(globalIndex)}
                        onCheckedChange={() => toggleSelectProspect(globalIndex)}
                        aria-label={`Select ${prospect.company_name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm min-w-[32px]">{prospect.lead_score}</span>
                        <StarRating rating={starRating} />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{prospect.company_name}</TableCell>
                    <TableCell>{prospect.industry}</TableCell>
                    <TableCell>{prospect.location}</TableCell>
                    <TableCell>{prospect.size}</TableCell>
                    <TableCell className="align-top">
                      <div className="space-y-3">
                        {(prospect.contacts && prospect.contacts.length > 0 ? prospect.contacts : [{ name: prospect.contact_name, title: prospect.title, email: prospect.email, phone: '' }]).map((contact, contactIdx) => (
                          <div key={contactIdx} className={cn("text-sm", contactIdx > 0 && "pt-2 border-t border-border")}>
                            <div className="font-medium">{contact.name}</div>
                            <div className="text-muted-foreground text-xs">{contact.title}</div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <Mail className="h-3 w-3" />
                              <a href={`mailto:${contact.email}`} className="hover:text-primary">{contact.email}</a>
                            </div>
                            {contact.phone && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                <a href={`tel:${contact.phone}`} className="hover:text-primary">{contact.phone}</a>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let pageNumber: number;
              if (totalPages <= 7) {
                pageNumber = i + 1;
              } else if (currentPage <= 4) {
                pageNumber = i + 1;
              } else if (currentPage >= totalPages - 3) {
                pageNumber = totalPages - 6 + i;
              } else {
                pageNumber = currentPage - 3 + i;
              }

              return (
                <Button
                  key={pageNumber}
                  variant={currentPage === pageNumber ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(pageNumber)}
                  className="w-9 h-9 p-0"
                >
                  {pageNumber}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
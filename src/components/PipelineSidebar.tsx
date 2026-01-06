import { Mail, UserPlus, TrendingUp, CheckCircle, Check, PhoneCall, Rocket, Plus, Trash2, Edit2, GripVertical, ChevronDown, ChevronRight, ChevronsDown, ChevronsRight, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export interface Stage {
  id: string;
  label: string;
  description: string;
  icon: string;
  parentId?: string;
}

interface PipelineSidebarProps {
  stages: Stage[];
  selectedStageId: string;
  onStageSelect: (stageId: string) => void;
  onAddStage: (afterIndex?: number) => void;
  onRemoveStage: (stageId: string) => void;
  onUpdateStage: (stageId: string, updates: Partial<Stage>) => void;
  onReorderStages: (stages: Stage[]) => void;
  onDuplicateStage: (stageId: string) => void;
}

const iconMap = {
  Mail,
  UserPlus,
  TrendingUp,
  CheckCircle,
  PhoneCall,
  Rocket,
};

interface SortableStageItemProps {
  stage: Stage;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onAddAfter: () => void;
  canRemove: boolean;
}

interface SortableStageItemProps {
  stage: Stage;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onAddAfter: () => void;
  onDuplicate: () => void;
  canRemove: boolean;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  isDraggedOver: boolean;
  canBeParent: boolean;
}

function SortableStageItem({
  stage,
  index,
  isSelected,
  onSelect,
  onEdit,
  onRemove,
  onAddAfter,
  onDuplicate,
  canRemove,
  depth,
  hasChildren,
  isExpanded,
  onToggleExpand,
  isDraggedOver,
  canBeParent,
}: SortableStageItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stage.id });

  const { setNodeRef: setDroppableNodeRef } = useDroppable({
    id: `droppable-${stage.id}`,
    data: { stage },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = iconMap[stage.icon as keyof typeof iconMap] || Mail;

  // Combine refs
  const setRefs = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    setDroppableNodeRef(node);
  };

  return (
    <div
      ref={setRefs}
      style={{
        ...style,
        marginLeft: `${depth * 24}px`,
      }}
      className={cn(
        "relative group animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        depth > 0 && "transition-all duration-300"
      )}
    >
      {/* Visual connector line for child stages */}
      {depth > 0 && (
        <>
          {/* Horizontal line connecting to parent */}
          <div
            className="absolute left-0 top-7 h-px bg-border/50"
            style={{ width: "16px", marginLeft: "-16px" }}
          />
          {/* Vertical line from parent (only if not last child) */}
          <div
            className="absolute top-0 w-px bg-border/50"
            style={{
              left: "-16px",
              height: "28px",
            }}
          />
        </>
      )}

      <button
        type="button"
        onPointerUp={(e) => {
          const target = e.target as HTMLElement;
          if (target?.closest?.("[data-dnd-handle]")) return;
          if (target?.closest?.("[data-stage-action]")) return;
          if (isDragging) return;
          onSelect();
        }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target?.closest?.("[data-dnd-handle]")) return;
          if (target?.closest?.("[data-stage-action]")) return;
          if (isDragging) return;
          onSelect();
        }}
        aria-pressed={isSelected}
        className={cn(
          "w-full flex items-start gap-2.5 p-3 rounded-lg transition-all text-left relative bg-background",
          isSelected
            ? "border-2 border-green-500 shadow-sm"
            : "border border-border hover:border-muted-foreground/30",
          isDraggedOver && canBeParent && "border-2 border-primary bg-primary/5 shadow-lg"
        )}
      >
        {/* Drag handle (drag only) */}
        <div
          ref={setActivatorNodeRef}
          {...listeners}
          {...attributes}
          onClickCapture={(e) => e.stopPropagation()}
          className="cursor-grab active:cursor-grabbing touch-none p-0.5 -ml-1 hover:bg-muted rounded"
          data-dnd-handle
          aria-label="Reorder stage"
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* Expand/Collapse button for parents */}
        {hasChildren && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="w-5 h-5 flex items-center justify-center hover:bg-muted/50 rounded transition-all -ml-1 cursor-pointer"
          >
            <ChevronRight
              className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                isExpanded && "rotate-90"
              )}
            />
          </div>
        )}

        {/* Number circle or checkmark */}
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold relative z-10",
            isSelected ? "bg-green-500 text-white" : "bg-muted text-muted-foreground",
            !hasChildren && "ml-5"
          )}
        >
          {isSelected ? (
            <Check className="w-4 h-4" />
          ) : (
            <span>{stage.parentId ? String.fromCharCode(65 + index) : index + 1}</span>
          )}
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <div className={cn("text-sm font-semibold mb-0.5", "text-foreground")}>
            {stage.label}
          </div>
          <div className="text-xs text-muted-foreground leading-tight">
            {stage.description}
          </div>
        </div>
      </button>

      {/* Edit, Duplicate, and Delete buttons */}
       <div className="absolute right-2 top-2 opacity-0 pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100 transition-opacity flex gap-1 z-20">
         <Button
           size="icon"
           variant="secondary"
           className="h-6 w-6 rounded-full shadow-md"
           data-stage-action
           onClick={(e) => {
             e.stopPropagation();
             onEdit();
           }}
         >
           <Edit2 className="w-3 h-3" />
         </Button>
         <Button
           size="icon"
           variant="secondary"
           className="h-6 w-6 rounded-full shadow-md"
           data-stage-action
           onClick={(e) => {
             e.stopPropagation();
             onDuplicate();
           }}
         >
           <Copy className="w-3 h-3" />
         </Button>
         {canRemove && (
           <Button
             size="icon"
             variant="destructive"
             className="h-6 w-6 rounded-full shadow-md"
             data-stage-action
             onClick={(e) => {
               e.stopPropagation();
               onRemove();
             }}
           >
             <Trash2 className="w-3 h-3" />
           </Button>
         )}
       </div>

      {/* Add Stage button - positioned at bottom center */}
       <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 opacity-0 pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100 transition-opacity z-20">
         <Button
           size="icon"
           className="h-6 w-6 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md"
           data-stage-action
           onClick={(e) => {
             e.stopPropagation();
             onAddAfter();
           }}
         >
           <Plus className="w-3 h-3" />
         </Button>
       </div>
    </div>
  );
}

export function PipelineSidebar({
  stages,
  selectedStageId,
  onStageSelect,
  onAddStage,
  onRemoveStage,
  onUpdateStage,
  onReorderStages,
  onDuplicateStage,
}: PipelineSidebarProps) {
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editParentId, setEditParentId] = useState<string>("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [draggedStageId, setDraggedStageId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  
  // Initialize with all parent stages expanded
  const [expandedStages, setExpandedStages] = useState<Set<string>>(() => {
    const parentsWithChildren = new Set<string>();
    stages.forEach((stage) => {
      if (stages.some((s) => s.parentId === stage.id)) {
        parentsWithChildren.add(stage.id);
      }
    });
    return parentsWithChildren;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px of movement before drag activates, allowing clicks to work
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragEndEvent) => {
    setDraggedStageId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setOverId(event.over?.id as string || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedStageId(null);
    setOverId(null);

    if (!over || active.id === over.id) return;

    // Check if we're dropping ON a stage (to make it a parent) or BETWEEN stages (to reorder)
    const overId = over.id as string;
    const activeId = active.id as string;
    
    // If the overId starts with "droppable-", we're dropping on a stage to make it a parent
    if (overId.startsWith("droppable-")) {
      const potentialParentId = overId.replace("droppable-", "");
      
      // Prevent making a stage its own parent or creating circular references
      if (!wouldCreateCircularRef(activeId, potentialParentId)) {
        onUpdateStage(activeId, { parentId: potentialParentId });
        // Expand the new parent
        setExpandedStages((prev) => new Set(prev).add(potentialParentId));
      }
    } else {
      // Normal reordering
      const oldIndex = stages.findIndex((s) => s.id === activeId);
      const newIndex = stages.findIndex((s) => s.id === overId);
      const newStages = arrayMove(stages, oldIndex, newIndex);
      onReorderStages(newStages);
    }
  };

  const handleEditClick = (stage: Stage) => {
    setEditingStage(stage);
    setEditLabel(stage.label);
    setEditDescription(stage.description);
    setEditParentId(stage.parentId || "");
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingStage) {
      onUpdateStage(editingStage.id, {
        label: editLabel,
        description: editDescription,
        parentId: editParentId || undefined,
      });
      setIsEditDialogOpen(false);
      setEditingStage(null);
    }
  };

  // Helper function to get stage depth for indentation
  const getStageDepth = (stageId: string, depth = 0): number => {
    const stage = stages.find((s) => s.id === stageId);
    if (!stage || !stage.parentId || depth > 10) return depth; // Prevent infinite loops
    return getStageDepth(stage.parentId, depth + 1);
  };

  // Helper function to check if a stage would create a circular reference
  const wouldCreateCircularRef = (childId: string, potentialParentId: string): boolean => {
    if (!potentialParentId) return false;
    if (childId === potentialParentId) return true;
    
    let currentId = potentialParentId;
    const visited = new Set<string>();
    
    while (currentId) {
      if (visited.has(currentId)) return true; // Circular reference detected
      visited.add(currentId);
      
      const stage = stages.find((s) => s.id === currentId);
      if (!stage || !stage.parentId) break;
      if (stage.parentId === childId) return true;
      currentId = stage.parentId;
    }
    
    return false;
  };

  // Get available parent stages (excluding self and children)
  const getAvailableParents = (): Stage[] => {
    if (!editingStage) return [];
    return stages.filter((s) => {
      if (s.id === editingStage.id) return false; // Can't be own parent
      return !wouldCreateCircularRef(editingStage.id, s.id); // Prevent circular refs
    });
  };

  // Check if a stage has children
  const hasChildren = (stageId: string): boolean => {
    return stages.some((s) => s.parentId === stageId);
  };

  // Count direct children of a stage
  const getChildCount = (stageId: string): number => {
    return stages.filter((s) => s.parentId === stageId).length;
  };

  // Get visible stages (respecting collapsed parents)
  const getVisibleStages = (): Stage[] => {
    const isVisible = (stage: Stage): boolean => {
      if (!stage.parentId) return true; // Top-level stages always visible
      
      const parent = stages.find((s) => s.id === stage.parentId);
      if (!parent) return true; // Parent not found, show anyway
      
      // Check if parent is expanded and visible
      return expandedStages.has(parent.id) && isVisible(parent);
    };

    return stages.filter(isVisible);
  };

  const toggleStageExpansion = (stageId: string) => {
    setExpandedStages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stageId)) {
        newSet.delete(stageId);
      } else {
        newSet.add(stageId);
      }
      return newSet;
    });
  };

  const toggleExpandAll = () => {
    const parentsWithChildren = stages
      .filter((stage) => hasChildren(stage.id))
      .map((stage) => stage.id);
    
    // If all are expanded, collapse all. Otherwise, expand all.
    const allExpanded = parentsWithChildren.every((id) => expandedStages.has(id));
    
    if (allExpanded) {
      setExpandedStages(new Set());
    } else {
      setExpandedStages(new Set(parentsWithChildren));
    }
  };

  // Check if all parent stages are expanded
  const areAllExpanded = () => {
    const parentsWithChildren = stages
      .filter((stage) => hasChildren(stage.id))
      .map((stage) => stage.id);
    
    if (parentsWithChildren.length === 0) return false;
    return parentsWithChildren.every((id) => expandedStages.has(id));
  };

  return (
    <div className="w-64 bg-background border-r border-border p-4 flex flex-col">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-semibold text-foreground">
            Campaign Config
          </h1>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={toggleExpandAll}
            title={areAllExpanded() ? "Collapse All" : "Expand All"}
          >
            {areAllExpanded() ? (
              <ChevronsDown className="w-4 h-4" />
            ) : (
              <ChevronsRight className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">Configure outreach campaign</p>
      </div>

      <nav className="space-y-2 relative flex-1 overflow-auto">
        {/* Connecting line */}
        {stages.length > 1 && (
          <div className="absolute left-[30px] top-8 bottom-8 w-px bg-border pointer-events-none" />
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={stages.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            {getVisibleStages().map((stage, index) => {
              const isDraggedOver = overId === `droppable-${stage.id}`;
              const canBeParent = draggedStageId 
                ? !wouldCreateCircularRef(draggedStageId, stage.id) && draggedStageId !== stage.id
                : false;
              
              // Calculate display index based on whether it's a parent or child
              let displayIndex = 0;
              if (stage.parentId) {
                // For child stages: find index among siblings
                const siblings = stages.filter((s) => s.parentId === stage.parentId);
                displayIndex = siblings.findIndex((s) => s.id === stage.id);
              } else {
                // For parent stages: count only parent stages before it
                const parents = stages.filter((s) => !s.parentId);
                displayIndex = parents.findIndex((s) => s.id === stage.id);
              }
              
              return (
                <SortableStageItem
                  key={stage.id}
                  stage={stage}
                  index={displayIndex}
                  isSelected={selectedStageId === stage.id}
                  onSelect={() => onStageSelect(stage.id)}
                  onEdit={() => handleEditClick(stage)}
                  onRemove={() => onRemoveStage(stage.id)}
                  onAddAfter={() => onAddStage(index)}
                  onDuplicate={() => onDuplicateStage(stage.id)}
                  canRemove={stages.length > 1}
                  depth={getStageDepth(stage.id)}
                  hasChildren={hasChildren(stage.id)}
                  isExpanded={expandedStages.has(stage.id)}
                  onToggleExpand={() => toggleStageExpansion(stage.id)}
                  isDraggedOver={isDraggedOver}
                  canBeParent={canBeParent}
                />
              );
            })}
          </SortableContext>
        </DndContext>
      </nav>

      {/* Edit Stage Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Stage</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-label">Stage Name</Label>
              <Input
                id="edit-label"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                placeholder="e.g., Lead Generation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="e.g., Initial outreach to prospects"
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-parent">Parent Stage</Label>
              <Select value={editParentId || "none"} onValueChange={(value) => setEditParentId(value === "none" ? "" : value)}>
                <SelectTrigger id="edit-parent">
                  <SelectValue placeholder="No parent (top level)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No parent (top level)</SelectItem>
                  {getAvailableParents().map((parentStage) => (
                    <SelectItem key={parentStage.id} value={parentStage.id}>
                      {parentStage.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Child stages will be indented and connected to their parent
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

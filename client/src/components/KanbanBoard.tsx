import { useState, useEffect } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KanbanColumn } from "./KanbanColumn";
import { TenderDialog } from "./TenderDialog";
import { ColumnDialog } from "./ColumnDialog";
import { useColumns } from "../hooks/use-columns";
import { useTenders, useUpdateTender } from "../hooks/use-tenders";
import { useCustomers } from "../hooks/use-customers";
import type { Tender, Column } from "@shared/schema";

export function KanbanBoard() {
  const { data: columnsData = [] } = useColumns();
  const { data: tendersData } = useTenders();
  const { data: customers = [] } = useCustomers();
  const updateTender = useUpdateTender();

  // Sort columns by order
  const columns = [...columnsData].sort((a, b) => a.order - b.order);
  
  // Local state for optimistic UI during drag
  const [optimisticTenders, setOptimisticTenders] = useState<Tender[]>([]);
  
  useEffect(() => {
    // Sync local state with server data
    if (tendersData) {
      setOptimisticTenders(tendersData);
    }
  }, [tendersData]);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  // Dialog states
  const [tenderDialogOpen, setTenderDialogOpen] = useState(false);
  const [activeTender, setActiveTender] = useState<Tender | undefined>(undefined);
  const [activeColumnIdForNewTender, setActiveColumnIdForNewTender] = useState<number | undefined>(undefined);

  const [columnDialogOpen, setColumnDialogOpen] = useState(false);
  const [activeColumn, setActiveColumn] = useState<Column | undefined>(undefined);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceColId = parseInt(source.droppableId);
    const destColId = parseInt(destination.droppableId);
    const tenderId = parseInt(draggableId);

    // Optimistic Update Array Mutation
    const newTenders = [...optimisticTenders];
    
    // Find the moved item
    const movedItemIndex = newTenders.findIndex(t => t.id === tenderId);
    const movedItem = newTenders[movedItemIndex];
    if (!movedItem) return;

    // We filter tenders for destination column to correctly insert based on index
    const destColumnTenders = newTenders
      .filter(t => t.columnId === destColId && t.id !== tenderId)
      .sort((a, b) => a.order - b.order);
      
    // Insert at new index
    destColumnTenders.splice(destination.index, 0, { ...movedItem, columnId: destColId });

    // Update global array with new columnId and recalculated orders for destination
    const updatedTenders = newTenders.map(t => {
      if (t.columnId === destColId || t.id === tenderId) {
        const newIndex = destColumnTenders.findIndex(dct => dct.id === t.id);
        if (newIndex !== -1) {
          return { ...t, columnId: destColId, order: newIndex };
        }
      }
      return t;
    });

    setOptimisticTenders(updatedTenders);

    // Fire actual mutations for items whose column or order changed in the destination
    destColumnTenders.forEach((t, idx) => {
      // Find original to see if changed
      const original = tendersData.find(ot => ot.id === t.id);
      if (original && (original.columnId !== destColId || original.order !== idx)) {
        updateTender.mutate({ id: t.id, columnId: destColId, order: idx });
      }
    });
  };

  const openNewTender = (columnId?: number) => {
    setActiveTender(undefined);
    setActiveColumnIdForNewTender(columnId);
    setTenderDialogOpen(true);
  };

  const openEditTender = (tender: Tender) => {
    setActiveTender(tender);
    setTenderDialogOpen(true);
  };

  const openNewColumn = () => {
    setActiveColumn(undefined);
    setColumnDialogOpen(true);
  };

  const openEditColumn = (column: Column) => {
    setActiveColumn(column);
    setColumnDialogOpen(true);
  };

  if (!isMounted) return null;

  return (
    <div className="flex-1 overflow-hidden flex flex-col relative">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex h-full gap-6 overflow-x-auto p-6 pb-12 items-start scrollbar-custom relative z-10">
          {columns.map(column => {
            const columnTenders = optimisticTenders
              .filter(t => t.columnId === column.id)
              .sort((a, b) => a.order - b.order);

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tenders={columnTenders}
                customers={customers}
                onAddTender={openNewTender}
                onEditColumn={openEditColumn}
                onTenderClick={openEditTender}
              />
            );
          })}

          {columns.length < 6 && (
            <div className="w-[320px] shrink-0 mt-2">
              <Button 
                variant="outline" 
                onClick={openNewColumn}
                className="w-full h-[52px] border-dashed border-white/20 text-white/50 hover:text-white hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent rounded-xl"
              >
                <Plus className="w-5 h-5 mr-2" />
                Добавить колонку
              </Button>
            </div>
          )}
        </div>
      </DragDropContext>

      <TenderDialog 
        open={tenderDialogOpen} 
        onOpenChange={setTenderDialogOpen} 
        tender={activeTender}
        defaultColumnId={activeColumnIdForNewTender}
      />
      
      <ColumnDialog
        open={columnDialogOpen}
        onOpenChange={setColumnDialogOpen}
        column={activeColumn}
        currentOrderCount={columns.length}
      />
    </div>
  );
}

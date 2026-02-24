import { Droppable } from "@hello-pangea/dnd";
import { Plus, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KanbanCard } from "./KanbanCard";
import type { Column, Tender, Customer } from "@shared/schema";

interface KanbanColumnProps {
  column: Column;
  tenders: Tender[];
  customers: Customer[];
  onAddTender: (columnId: number) => void;
  onEditColumn: (column: Column) => void;
  onTenderClick: (tender: Tender) => void;
}

export function KanbanColumn({ column, tenders, customers, onAddTender, onEditColumn, onTenderClick }: KanbanColumnProps) {
  return (
    <div className="flex flex-col w-[320px] shrink-0 max-h-full">
      <div 
        className="flex items-center justify-between p-3 mb-4 rounded-xl glass-panel group cursor-pointer hover:bg-white/5 transition-colors"
        onDoubleClick={() => onEditColumn(column)}
      >
        <div className="flex items-center gap-3">
          <h3 className="font-display font-semibold text-lg">{column.title}</h3>
          <span className="bg-white/10 text-white/60 text-xs py-0.5 px-2 rounded-full font-medium">
            {tenders.length}
          </span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity text-white/50 hover:text-white"
          onClick={(e) => { e.stopPropagation(); onEditColumn(column); }}
        >
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>

      <Droppable droppableId={column.id.toString()}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto scrollbar-custom p-1 space-y-3 rounded-2xl transition-colors min-h-[150px] ${
              snapshot.isDraggingOver ? "bg-white/5 border border-dashed border-primary/30" : "bg-transparent"
            }`}
          >
            {tenders.map((tender, index) => (
              <KanbanCard 
                key={tender.id} 
                tender={tender} 
                index={index} 
                customer={customers.find(c => c.id === tender.customerId)}
                onClick={() => onTenderClick(tender)}
              />
            ))}
            {provided.placeholder}
            
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/10 border border-transparent hover:border-primary/20 transition-all rounded-xl mt-2"
              onClick={() => onAddTender(column.id)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Добавить тендер
            </Button>
          </div>
        )}
      </Droppable>
    </div>
  );
}

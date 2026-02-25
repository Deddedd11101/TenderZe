import { Draggable } from "@hello-pangea/dnd";
import { format, differenceInDays, startOfDay } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar, Building2, GripVertical, Link as LinkIcon, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Tender } from "@shared/schema";
import { clsx } from "clsx";

interface KanbanCardProps {
  tender: Tender;
  index: number;
  onClick: () => void;
}

function getDueDateInfo(dateString: string | Date | null) {
  if (!dateString) return { label: 'Нет даты', color: 'bg-muted/30 text-muted-foreground border-white/10', daysLeft: null };
  
  const due = startOfDay(new Date(dateString));
  const today = startOfDay(new Date());
  const diffDays = differenceInDays(due, today);

  if (diffDays < 0) return { label: 'Просрочено', color: 'bg-destructive/20 text-destructive border-destructive/30', daysLeft: diffDays };
  if (diffDays <= 7) return { label: `Осталось ${diffDays} дн.`, color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', daysLeft: diffDays };
  return { label: `Осталось ${diffDays} дн.`, color: 'bg-primary/20 text-primary border-primary/30', daysLeft: diffDays };
}

export function KanbanCard({ tender, index, onClick }: KanbanCardProps) {
  const info = getDueDateInfo(tender.dueDate);

  return (
    <Draggable draggableId={tender.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={clsx(
            "group relative bg-card/80 backdrop-blur-sm border rounded-xl p-4 transition-all duration-200 select-none",
            snapshot.isDragging ? "shadow-2xl shadow-primary/20 border-primary/50 rotate-2 z-50" : "shadow-md hover:shadow-xl hover:border-primary/30 border-white/5 hover:-translate-y-0.5"
          )}
        >
          <div className="flex justify-between items-start mb-3">
            <Badge variant="outline" className={clsx("font-medium", info.color)}>
              {info.label}
            </Badge>
            <div className="text-white/20 group-hover:text-white/60 transition-colors">
              <GripVertical className="w-4 h-4" />
            </div>
          </div>
          
          <h4 className="font-semibold text-foreground leading-snug mb-3 line-clamp-2">
            {tender.title}
          </h4>
          
          <div className="space-y-2 text-sm text-muted-foreground">
            {tender.companyName && (
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-primary/70" />
                <span className="truncate">{tender.companyName}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-primary/70" />
              <span>{format(new Date(tender.dueDate), 'd MMM yyyy', { locale: ru })}</span>
            </div>

            {tender.cost && (
              <div className="flex items-center gap-2 text-primary font-medium">
                <Wallet className="w-3.5 h-3.5" />
                <span>{tender.cost}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}

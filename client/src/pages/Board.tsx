import { KanbanBoard } from "../components/KanbanBoard";
import { Button } from "@/components/ui/button";
import { Plus, Archive, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { TenderDialog } from "../components/TenderDialog";
import { useTenders } from "../hooks/use-tenders";
import { KanbanCard } from "../components/KanbanCard";

export default function Board() {
  const [tenderDialogOpen, setTenderDialogOpen] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [activeTender, setActiveTender] = useState<any>(null);

  const { data: archivedTenders = [] } = useTenders(true);
  const archivedOnly = archivedTenders.filter(t => t.isArchived);

  return (
    <div className="h-full">
      {showArchive ? (
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setShowArchive(false)} className="text-white/60 hover:text-white">
              <ChevronLeft className="w-5 h-5 mr-1" /> Назад к доске
            </Button>
            <h2 className="text-3xl font-display font-bold text-white flex items-center gap-3">
              <Archive className="w-8 h-8 text-primary" />
              Архив тендеров
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {archivedOnly.map(tender => (
              <KanbanCard 
                key={tender.id} 
                tender={tender} 
                index={0} 
                onClick={() => {
                  setActiveTender(tender);
                  setTenderDialogOpen(true);
                }} 
              />
            ))}
            {archivedOnly.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                Архив пуст
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col relative">
          <div className="px-8 py-4 flex justify-between items-center relative z-20">
             <div className="flex gap-4">
                <Button 
                  onClick={() => setShowArchive(true)}
                  variant="outline"
                  className="border-white/10 hover:bg-white/5 text-white/70 rounded-xl"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  Архив
                </Button>
             </div>
             <Button 
               onClick={() => {
                 setActiveTender(null);
                 setTenderDialogOpen(true);
               }}
               className="bg-primary text-background hover:bg-primary/90 shadow-lg shadow-primary/25 rounded-xl px-5"
             >
               <Plus className="w-4 h-4 mr-2" />
               Добавить тендер
             </Button>
          </div>
          <KanbanBoard />
        </div>
      )}

      <TenderDialog 
        open={tenderDialogOpen} 
        onOpenChange={setTenderDialogOpen}
        tender={activeTender}
      />
    </div>
  );
}

import { KanbanBoard } from "../components/KanbanBoard";
import { Button } from "@/components/ui/button";
import { Plus, Archive, ChevronLeft, LayoutGrid, List, ArrowUpDown } from "lucide-react";
import { useState, useMemo } from "react";
import { TenderDialog } from "../components/TenderDialog";
import { useTenders, useUpdateTender } from "../hooks/use-tenders";
import { useColumns } from "../hooks/use-columns";
import { KanbanCard } from "../components/KanbanCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { clsx } from "clsx";

import { KanbanBoard } from "../components/KanbanBoard";
import { Button } from "@/components/ui/button";
import { Plus, Archive, ChevronLeft, LayoutGrid, List, ArrowUpDown, Download, Upload } from "lucide-react";
import { useState, useMemo, useRef } from "react";
// ... (rest of imports)

export default function Board() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    window.location.href = "/api/tenders/template";
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const csvData = event.target?.result;
      await apiRequest("POST", "/api/tenders/import", { csvData });
      queryClient.invalidateQueries({ queryKey: [api.tenders.list.path] });
    };
    reader.readAsText(file);
  };

  return (
    // ... (rest of component)
    <div className="flex gap-4 items-center">
       <div className="relative group">
         <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white/70 rounded-xl">
           Импорт
         </Button>
         <div className="absolute hidden group-hover:block bg-card border border-white/10 rounded-xl mt-1 z-50 min-w-[200px]">
            <button onClick={handleDownloadTemplate} className="flex items-center w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm">
              <Download className="w-4 h-4 mr-2" /> Скачать шаблон
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm">
              <Upload className="w-4 h-4 mr-2" /> Загрузить CSV
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
         </div>
       </div>
       <Button 
         onClick={() => setShowArchive(true)}
                  variant="outline"
                  className="border-white/10 hover:bg-white/5 text-white/70 rounded-xl"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  Архив
                </Button>

                <div className="h-8 w-[1px] bg-white/10 mx-2" />

                <div className="flex bg-black/20 p-1 rounded-xl border border-white/5">
                  <Button 
                    variant={viewMode === 'kanban' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    onClick={() => setViewMode('kanban')}
                    className={clsx("rounded-lg h-8", viewMode === 'kanban' ? "bg-primary text-background" : "text-white/50 hover:text-white")}
                  >
                    <LayoutGrid className="w-4 h-4 mr-2" /> Канбан
                  </Button>
                  <Button 
                    variant={viewMode === 'table' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    onClick={() => setViewMode('table')}
                    className={clsx("rounded-lg h-8", viewMode === 'table' ? "bg-primary text-background" : "text-white/50 hover:text-white")}
                  >
                    <List className="w-4 h-4 mr-2" /> Таблица
                  </Button>
                </div>
             </div>
             <Button 
               onClick={() => {
                 setActiveTender(null);
                 setTenderDialogOpen(true);
               }}
               className="bg-primary text-background hover:bg-primary/90 shadow-lg shadow-primary/25 rounded-xl px-5 font-bold"
             >
               <Plus className="w-4 h-4 mr-2" />
               Добавить тендер
             </Button>
          </div>
          
          {viewMode === 'kanban' ? <KanbanBoard /> : renderTableView()}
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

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

export default function Board() {
  const [tenderDialogOpen, setTenderDialogOpen] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [activeTender, setActiveTender] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  
  const { data: allTenders = [] } = useTenders(true);
  const { data: columns = [] } = useColumns();
  const updateTender = useUpdateTender();

  const [sortConfig, setSortSortConfig] = useState<{key: string, direction: 'asc' | 'desc'} | null>(null);

  const activeTenders = useMemo(() => allTenders.filter(t => !t.isArchived), [allTenders]);
  const archivedTenders = useMemo(() => allTenders.filter(t => t.isArchived), [allTenders]);

  const sortedTenders = useMemo(() => {
    let items = [...activeTenders];
    if (sortConfig) {
      items.sort((a: any, b: any) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [activeTenders, sortConfig]);

  const toggleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortSortConfig({ key, direction });
  };

  const handleToggleComm = async (tender: any, type: 'email' | 'call' | 'meet') => {
    const field = type === 'email' ? 'emailComm' : type === 'call' ? 'callComm' : 'meetComm';
    await updateTender.mutateAsync({
      id: tender.id,
      [field]: !tender[field]
    });
  };

  const renderTableView = () => (
    <div className="px-8 pb-10 overflow-x-auto">
      <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead onClick={() => toggleSort('title')} className="cursor-pointer text-white/70 hover:text-white transition-colors">
                Название <ArrowUpDown className="inline w-3 h-3 ml-1" />
              </TableHead>
              <TableHead onClick={() => toggleSort('companyName')} className="cursor-pointer text-white/70 hover:text-white transition-colors">
                Компания <ArrowUpDown className="inline w-3 h-3 ml-1" />
              </TableHead>
              <TableHead onClick={() => toggleSort('cost')} className="cursor-pointer text-white/70 hover:text-white transition-colors">
                Стоимость <ArrowUpDown className="inline w-3 h-3 ml-1" />
              </TableHead>
              <TableHead onClick={() => toggleSort('dueDate')} className="cursor-pointer text-white/70 hover:text-white transition-colors">
                Дедлайн <ArrowUpDown className="inline w-3 h-3 ml-1" />
              </TableHead>
              <TableHead className="text-white/70">Статус</TableHead>
              <TableHead className="text-white/70">Коммуникация</TableHead>
              <TableHead className="text-white/70">Ответственный</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTenders.map((tender) => (
              <TableRow 
                key={tender.id} 
                className="border-white/5 hover:bg-white/5 cursor-pointer"
                onClick={() => { setActiveTender(tender); setTenderDialogOpen(true); }}
              >
                <TableCell className="font-medium text-white">{tender.title}</TableCell>
                <TableCell className="text-white/70">{tender.companyName || "-"}</TableCell>
                <TableCell className="text-primary font-bold">{tender.cost || "-"}</TableCell>
                <TableCell className="text-white/70">
                  {format(new Date(tender.dueDate), 'dd.MM.yyyy')}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    {columns.find(c => c.id === tender.columnId)?.title || "Неизвестно"}
                  </Badge>
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-1">
                      <Checkbox checked={tender.emailComm} onCheckedChange={() => handleToggleComm(tender, 'email')} />
                      <span className="text-[10px] text-white/40">Email</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={tender.callComm} onCheckedChange={() => handleToggleComm(tender, 'call')} />
                      <span className="text-[10px] text-white/40">Call</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={tender.meetComm} onCheckedChange={() => handleToggleComm(tender, 'meet')} />
                      <span className="text-[10px] text-white/40">Meet</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-white/70">{tender.responsiblePerson || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );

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
            {archivedTenders.map(tender => (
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
            {archivedTenders.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                Архив пуст
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col relative">
          <div className="px-8 py-4 flex justify-between items-center relative z-20">
             <div className="flex gap-4 items-center">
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

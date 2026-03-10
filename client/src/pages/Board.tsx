import { KanbanBoard } from "../components/KanbanBoard";
import { Button } from "@/components/ui/button";
import { Plus, Archive, LayoutGrid, List, Download, Upload, Edit2, Trash2, Eye, ArchiveRestore } from "lucide-react";
import { useState, useRef } from "react";
import { TenderDialog } from "../components/TenderDialog";
import { TenderSearch } from "../components/TenderSearch";
import { useTenders, useUpdateTender, useDeleteTender, useArchiveTender } from "../hooks/use-tenders";
import { useColumns } from "../hooks/use-columns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { clsx } from "clsx";

export default function Board() {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [tenderDialogOpen, setTenderDialogOpen] = useState(false);
  const [activeTender, setActiveTender] = useState<any>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [searchText, setSearchText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { data: tenders = [] } = useTenders({
    archived: showArchive,
    search: searchText || undefined,
  });
  const { data: columns = [] } = useColumns();
  const deleteTender = useDeleteTender();
  const archiveTender = useArchiveTender();

  const handleDownloadTemplate = () => {
    window.location.href = "/api/tenders/template";
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const csvData = event.target?.result;
        const response = await fetch("/api/tenders/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ csvData }),
        });
        if (response.ok) {
          window.location.reload();
        }
      } catch (err) {
        console.error("Error uploading file:", err);
      }
    };
    reader.readAsText(file);
  };

  const renderTableView = () => {
    const columnMap = new Map(columns.map(c => [c.id, c]));
    
    return (
      <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-white/70">Название</TableHead>
              <TableHead className="text-white/70">Компания</TableHead>
              <TableHead className="text-white/70">Стоимость</TableHead>
              <TableHead className="text-white/70">Дата окончания</TableHead>
              <TableHead className="text-white/70">Колонка</TableHead>
              <TableHead className="text-white/70">Описание</TableHead>
              <TableHead className="text-right text-white/70">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenders.map((tender) => (
              <TableRow key={tender.id} className="border-white/5 hover:bg-white/5 cursor-pointer">
                <TableCell className="font-medium text-white" onClick={() => {
                  setActiveTender(tender);
                  setTenderDialogOpen(true);
                }}>
                  {tender.title}
                </TableCell>
                <TableCell className="text-white/70">{tender.companyName || "-"}</TableCell>
                <TableCell className="text-primary font-bold">{tender.cost || "-"}</TableCell>
                <TableCell className="text-white/70">
                  {tender.dueDate ? format(new Date(tender.dueDate), "dd MMM yyyy", { locale: ru }) : "-"}
                </TableCell>
                <TableCell className="text-white/70">
                  {columnMap.get(tender.columnId)?.title || "-"}
                </TableCell>
                <TableCell className="text-white/70 max-w-[200px] truncate">{tender.description || "-"}</TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    {!showArchive && (
                      <>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-primary/20 text-white/70 hover:text-primary"
                          onClick={() => {
                            setActiveTender(tender);
                            setTenderDialogOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-primary/20 text-white/70 hover:text-primary"
                          onClick={() => {
                            setActiveTender(tender);
                            setTenderDialogOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-destructive/20 text-white/70 hover:text-destructive"
                          onClick={() => {
                            archiveTender.mutate(tender.id);
                          }}
                          title="Архивировать"
                        >
                          <Archive className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {showArchive && (
                      <>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-primary/20 text-white/70 hover:text-primary"
                          onClick={() => {
                            archiveTender.mutate(tender.id);
                          }}
                          title="Восстановить из архива"
                        >
                          <ArchiveRestore className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-destructive/20 text-white/70 hover:text-destructive"
                          onClick={() => {
                            if (confirm("Удалить тендер безвозвратно?")) {
                              deleteTender.mutate(tender.id);
                            }
                          }}
                          title="Удалить из архива"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 p-6">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-white">
            {showArchive ? 'Архив тендеров' : 'Тендеры'}
          </h1>
          <p className="text-white/50 text-sm">
            {tenders.length} {tenders.length === 1 ? 'тендер' : 'тендеров'}
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex gap-6 items-center flex-1">
          {!showArchive && (
            <TenderSearch 
              onSearch={(search) => {
                setSearchText(search);
              }}
            />
          )}

          {!showArchive && (
            <div className="relative group">
              <Button 
                variant="outline" 
                className="border-white/10 hover:bg-white/5 text-white/70 rounded-xl"
              >
                Импорт
              </Button>
              <div className="absolute hidden group-hover:block bg-card border border-white/10 rounded-xl mt-1 z-50 min-w-[200px]">
                <button 
                  onClick={handleDownloadTemplate} 
                  className="flex items-center w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm"
                >
                  <Download className="w-4 h-4 mr-2" /> Скачать шаблон
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="flex items-center w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm"
                >
                  <Upload className="w-4 h-4 mr-2" /> Загрузить CSV
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept=".csv" 
                  className="hidden" 
                />
              </div>
            </div>
          )}

          <Button 
            onClick={() => setShowArchive(!showArchive)}
            variant={showArchive ? "default" : "outline"}
            className={clsx(
              "rounded-xl",
              showArchive
                ? "bg-primary text-background hover:opacity-90"
                : "text-white/70 hover:text-white hover:bg-white/10"
            )}
          >
            <Archive className="w-4 h-4 mr-2" />
            {showArchive ? 'Вернуться к тендерам' : 'Архив'}
          </Button>

          {!showArchive && (
            <>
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
            </>
          )}
        </div>

        {!showArchive && (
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
        )}
      </div>

      <div className="flex-1">
        {showArchive ? renderTableView() : (viewMode === 'kanban' ? <KanbanBoard search={searchText} /> : renderTableView())}
      </div>

      <TenderDialog 
        open={tenderDialogOpen} 
        onOpenChange={setTenderDialogOpen}
        tender={activeTender}
      />
    </div>
  );
}

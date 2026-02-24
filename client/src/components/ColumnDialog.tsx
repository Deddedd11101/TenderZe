import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateColumn, useUpdateColumn, useDeleteColumn } from "../hooks/use-columns";
import type { Column } from "@shared/schema";

interface ColumnDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  column?: Column;
  currentOrderCount?: number;
}

export function ColumnDialog({ open, onOpenChange, column, currentOrderCount = 0 }: ColumnDialogProps) {
  const [title, setTitle] = useState("");
  
  const createColumn = useCreateColumn();
  const updateColumn = useUpdateColumn();
  const deleteColumn = useDeleteColumn();

  useEffect(() => {
    if (open) {
      setTitle(column?.title || "");
    }
  }, [open, column]);

  const handleSave = async () => {
    if (!title.trim()) return;
    
    if (column) {
      await updateColumn.mutateAsync({ id: column.id, title });
    } else {
      await createColumn.mutateAsync({ title, order: currentOrderCount });
    }
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!column) return;
    if (confirm("Удалить колонку? Все тендеры в ней должны быть перемещены или удалены.")) {
      await deleteColumn.mutateAsync(column.id);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-panel border-white/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">{column ? "Редактировать колонку" : "Новая колонка"}</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <Input 
            placeholder="Название колонки" 
            value={title} 
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            className="bg-black/20 border-white/10 focus-visible:ring-primary"
            autoFocus
          />
        </div>

        <DialogFooter className="flex items-center sm:justify-between w-full">
          {column ? (
            <Button type="button" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive hover:bg-destructive/20">
              Удалить
            </Button>
          ) : <div></div>}
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 hover:bg-white/5">
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={!title.trim() || createColumn.isPending || updateColumn.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
              Сохранить
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

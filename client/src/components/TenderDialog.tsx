import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useCreateTender, useUpdateTender, useDeleteTender } from "../hooks/use-tenders";
import { useCustomers, useCreateCustomer } from "../hooks/use-customers";
import { useColumns } from "../hooks/use-columns";
import type { Tender } from "@shared/schema";
import { clsx } from "clsx";

interface TenderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tender?: Tender;
  defaultColumnId?: number;
}

export function TenderDialog({ open, onOpenChange, tender, defaultColumnId }: TenderDialogProps) {
  const { data: customers = [] } = useCustomers();
  const { data: columns = [] } = useColumns();
  
  const createTender = useCreateTender();
  const updateTender = useUpdateTender();
  const deleteTender = useDeleteTender();
  const createCustomer = useCreateCustomer();

  const [title, setTitle] = useState("");
  const [customerId, setCustomerId] = useState<string>("none");
  const [columnId, setColumnId] = useState<string>("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState("");

  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(tender?.title || "");
      setCustomerId(tender?.customerId ? tender.customerId.toString() : "none");
      setColumnId(tender?.columnId ? tender.columnId.toString() : (defaultColumnId?.toString() || (columns[0]?.id.toString() || "")));
      setDueDate(tender?.dueDate ? new Date(tender.dueDate) : new Date());
      setDescription(tender?.description || "");
      setIsAddingCustomer(false);
      setNewCustomerName("");
    }
  }, [open, tender, defaultColumnId, columns]);

  const handleSave = async () => {
    if (!title.trim() || !dueDate || !columnId) return;

    const payload = {
      title,
      columnId: parseInt(columnId),
      customerId: customerId === "none" ? undefined : parseInt(customerId),
      dueDate: dueDate.toISOString(),
      description: description || null,
      order: tender?.order ?? 999, // Backend or board handles actual order sorting
    };

    if (tender) {
      await updateTender.mutateAsync({ id: tender.id, ...payload });
    } else {
      await createTender.mutateAsync(payload as any);
    }
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!tender) return;
    if (confirm("Вы уверены, что хотите удалить этот тендер?")) {
      await deleteTender.mutateAsync(tender.id);
      onOpenChange(false);
    }
  };

  const handleAddNewCustomer = async () => {
    if (!newCustomerName.trim()) return;
    const newCust = await createCustomer.mutateAsync({ name: newCustomerName });
    setCustomerId(newCust.id.toString());
    setIsAddingCustomer(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass-panel border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">
            {tender ? "Детали тендера" : "Новый тендер"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="space-y-2">
            <Label className="text-white/70">Название</Label>
            <Input 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="Например: Поставка оборудования"
              className="bg-black/20 border-white/10 focus-visible:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-white/70">Заказчик</Label>
              {isAddingCustomer ? (
                <div className="flex gap-2">
                  <Input 
                    autoFocus
                    placeholder="Имя заказчика" 
                    value={newCustomerName}
                    onChange={e => setNewCustomerName(e.target.value)}
                    className="bg-black/20 border-white/10 h-10"
                  />
                  <Button size="sm" onClick={handleAddNewCustomer} disabled={!newCustomerName.trim()} className="bg-primary hover:bg-primary/90">OK</Button>
                  <Button size="sm" variant="ghost" onClick={() => setIsAddingCustomer(false)}>Отмена</Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Select value={customerId} onValueChange={setCustomerId}>
                    <SelectTrigger className="bg-black/20 border-white/10 flex-1">
                      <SelectValue placeholder="Без заказчика" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10 text-foreground">
                      <SelectItem value="none" className="text-muted-foreground italic">Без заказчика</SelectItem>
                      {customers.map(c => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="icon" variant="outline" className="border-white/10 hover:bg-white/5 shrink-0" onClick={() => setIsAddingCustomer(true)}>
                    <Plus className="w-4 h-4 text-primary" />
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Статус (Колонка)</Label>
              <Select value={columnId} onValueChange={setColumnId}>
                <SelectTrigger className="bg-black/20 border-white/10">
                  <SelectValue placeholder="Выберите колонку" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10 text-foreground">
                  {columns.map(c => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2 flex flex-col">
            <Label className="text-white/70">Срок сдачи (Дедлайн)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={clsx(
                    "w-full justify-start text-left font-normal bg-black/20 border-white/10 hover:bg-white/5",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                  {dueDate ? format(dueDate, "PPP", { locale: ru }) : <span>Выберите дату</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 border-white/10 glass-panel" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                  className="bg-card text-foreground"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className="text-white/70">Описание</Label>
            <Textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="Дополнительная информация о тендере..."
              className="bg-black/20 border-white/10 focus-visible:ring-primary min-h-[100px] resize-none"
            />
          </div>
        </div>

        <DialogFooter className="flex items-center sm:justify-between w-full mt-2">
          {tender ? (
            <Button type="button" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive hover:bg-destructive/20">
              Удалить
            </Button>
          ) : <div></div>}
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 hover:bg-white/5">
              Отмена
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!title.trim() || !dueDate || !columnId || createTender.isPending || updateTender.isPending} 
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              {tender ? "Сохранить" : "Создать тендер"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

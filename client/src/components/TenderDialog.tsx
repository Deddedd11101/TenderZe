import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon, ExternalLink, Archive, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useCreateTender, useUpdateTender, useDeleteTender, useArchiveTender } from "../hooks/use-tenders";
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
  const { data: columns = [] } = useColumns();
  
  const createTender = useCreateTender();
  const updateTender = useUpdateTender();
  const deleteTender = useDeleteTender();
  const archiveTender = useArchiveTender();

  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [columnId, setColumnId] = useState<string>("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [etpName, setEtpName] = useState("");
  const [tenderType, setTenderType] = useState("");
  const [cost, setCost] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [requirements, setRequirements] = useState("");
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(tender?.title || "");
      setCompanyName(tender?.companyName || "");
      setColumnId(tender?.columnId ? tender.columnId.toString() : (defaultColumnId?.toString() || (columns[0]?.id.toString() || "")));
      setDueDate(tender?.dueDate ? new Date(tender.dueDate) : new Date());
      setDescription(tender?.description || "");
      setSourceUrl(tender?.sourceUrl || "");
      setEtpName(tender?.etpName || "");
      setTenderType(tender?.tenderType || "");
      setCost(tender?.cost || "");
      setPaymentTerms(tender?.paymentTerms || "");
      setRequirements(tender?.requirements || "");
      setComment(tender?.comment || "");
    }
  }, [open, tender, defaultColumnId, columns]);

  const handleSave = async () => {
    if (!title.trim() || !dueDate || !columnId) return;

    const payload = {
      title,
      companyName,
      columnId: parseInt(columnId),
      dueDate: dueDate.toISOString(),
      description: description || null,
      sourceUrl: sourceUrl || null,
      etpName: etpName || null,
      tenderType: tenderType || null,
      cost: cost || null,
      paymentTerms: paymentTerms || null,
      requirements: requirements || null,
      comment: comment || null,
      order: tender?.order ?? 999,
      isArchived: tender?.isArchived ?? false,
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

  const handleArchive = async () => {
    if (!tender) return;
    await archiveTender.mutateAsync(tender.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] glass-panel border-white/10 max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">
            {tender ? "Детали тендера" : "Новый тендер"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white/70">Название</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} className="bg-black/20 border-white/10" />
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Компания (Заказчик)</Label>
              <Input value={companyName} onChange={e => setCompanyName(e.target.value)} className="bg-black/20 border-white/10" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white/70">Стоимость</Label>
                <Input value={cost} onChange={e => setCost(e.target.value)} placeholder="0.00 ₽" className="bg-black/20 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label className="text-white/70">Тип тендера</Label>
                <Input value={tenderType} onChange={e => setTenderType(e.target.value)} className="bg-black/20 border-white/10" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">ЭТП (Площадка)</Label>
              <Input value={etpName} onChange={e => setEtpName(e.target.value)} className="bg-black/20 border-white/10" />
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Ссылка на источник</Label>
              <div className="flex gap-2">
                <Input value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} className="bg-black/20 border-white/10 flex-1" />
                {sourceUrl && (
                  <Button size="icon" variant="outline" asChild className="border-white/10 shrink-0">
                    <a href={sourceUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4" /></a>
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2 flex flex-col">
              <Label className="text-white/70">Дата окончания</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start bg-black/20 border-white/10">
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                    {dueDate ? format(dueDate, "PPP", { locale: ru }) : <span>Выберите дату</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 border-white/10 glass-panel" align="start">
                  <Calendar mode="single" selected={dueDate} onSelect={setDueDate} className="bg-card" />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Колонка</Label>
              <Select value={columnId} onValueChange={setColumnId}>
                <SelectTrigger className="bg-black/20 border-white/10">
                  <SelectValue placeholder="Выберите колонку" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  {columns.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Условия оплаты</Label>
              <Input value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} className="bg-black/20 border-white/10" />
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Требования</Label>
              <Textarea value={requirements} onChange={e => setRequirements(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-white/70">Комментарий</Label>
            <Textarea value={comment} onChange={e => setComment(e.target.value)} className="bg-black/20 border-white/10 min-h-[60px]" />
          </div>
          <div className="space-y-2">
            <Label className="text-white/70">Описание (краткое)</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} className="bg-black/20 border-white/10 min-h-[60px]" />
          </div>
        </div>

        <DialogFooter className="flex items-center sm:justify-between w-full mt-6">
          <div className="flex gap-2">
            {tender && (
              <>
                <Button type="button" variant="ghost" onClick={handleDelete} className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4 mr-2" /> Удалить
                </Button>
                {!tender.isArchived && (
                  <Button type="button" variant="ghost" onClick={handleArchive} className="text-muted-foreground hover:text-white hover:bg-white/5">
                    <Archive className="w-4 h-4 mr-2" /> В архив
                  </Button>
                )}
              </>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/10">Отмена</Button>
            <Button onClick={handleSave} disabled={!title.trim() || !dueDate} className="bg-primary text-background hover:bg-primary/90">
              {tender ? "Сохранить" : "Создать тендер"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

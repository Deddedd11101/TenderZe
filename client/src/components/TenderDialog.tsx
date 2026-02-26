import { useState, useEffect } from "react";
import { format, differenceInDays, startOfDay } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon, ExternalLink, Archive, Trash2, Edit3, Mail, Phone, User, Globe, DollarSign, List, FileText, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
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

  const [isEditing, setIsEditing] = useState(false);

  // Form state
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
  
  // New fields
  const [responsiblePerson, setResponsiblePerson] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [emailComm, setEmailComm] = useState(false);
  const [callComm, setCallComm] = useState(false);
  const [meetComm, setMeetComm] = useState(false);

  useEffect(() => {
    if (open) {
      setIsEditing(!tender); // If no tender, we are creating, so edit mode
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
      setResponsiblePerson(tender?.responsiblePerson || "");
      setContactEmail(tender?.contactEmail || "");
      setContactPhone(tender?.contactPhone || "");
      setEmailComm(tender?.emailComm || false);
      setCallComm(tender?.callComm || false);
      setMeetComm(tender?.meetComm || false);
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
      responsiblePerson: responsiblePerson || null,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      emailComm,
      callComm,
      meetComm,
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

  const handleToggleComm = async (type: 'email' | 'call' | 'meet') => {
    const field = type === 'email' ? 'emailComm' : type === 'call' ? 'callComm' : 'meetComm';
    const currentVal = type === 'email' ? emailComm : type === 'call' ? callComm : meetComm;
    const newVal = !currentVal;
    
    if (type === 'email') setEmailComm(newVal);
    else if (type === 'call') setCallComm(newVal);
    else if (type === 'meet') setMeetComm(newVal);

    if (tender) {
      await updateTender.mutateAsync({
        id: tender.id,
        [field]: newVal
      });
    }
  };

  const getDaysLeft = () => {
    if (!dueDate) return null;
    const diff = differenceInDays(startOfDay(dueDate), startOfDay(new Date()));
    if (diff < 0) return { label: 'Просрочено', color: 'text-destructive' };
    if (diff < 3) return { label: `Осталось ${diff} дн.`, color: 'text-destructive' };
    if (diff <= 7) return { label: `Осталось ${diff} дн.`, color: 'text-yellow-400' };
    return { label: `Осталось ${diff} дн.`, color: 'text-green-400' };
  };

  const daysLeft = getDaysLeft();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[80vw] w-[80vw] h-[80vh] glass-panel border-white/10 flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 border-b border-white/5 shrink-0">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-display text-primary">
              {tender ? (isEditing ? "Редактирование тендера" : "Детали тендера") : "Новый тендер"}
            </DialogTitle>
            {tender && !isEditing && (
              <Button variant="ghost" onClick={() => setIsEditing(true)} className="hover:bg-primary/20 text-primary">
                <Edit3 className="w-4 h-4 mr-2" /> Редактировать
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-10 scrollbar-custom">
          {/* Block: Основная информация */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-2">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-white/90">Основная информация</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-white/50">Название</Label>
                {isEditing ? <Input value={title} onChange={e => setTitle(e.target.value)} className="bg-black/20" /> : <div className="text-white font-medium">{title}</div>}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Компания (Заказчик)</Label>
                {isEditing ? <Input value={companyName} onChange={e => setCompanyName(e.target.value)} className="bg-black/20" /> : <div className="text-white">{companyName || "-"}</div>}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Стоимость</Label>
                {isEditing ? <Input value={cost} onChange={e => setCost(e.target.value)} placeholder="0.00 ₽" className="bg-black/20" /> : <div className="text-primary font-bold text-lg">{cost || "-"}</div>}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Тип тендера</Label>
                {isEditing ? <Input value={tenderType} onChange={e => setTenderType(e.target.value)} className="bg-black/20" /> : <div className="text-white">{tenderType || "-"}</div>}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">ЭТП (Площадка)</Label>
                {isEditing ? <Input value={etpName} onChange={e => setEtpName(e.target.value)} className="bg-black/20" /> : <div className="text-white">{etpName || "-"}</div>}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Ссылка на источник</Label>
                {isEditing ? (
                  <Input value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} className="bg-black/20" />
                ) : (
                  <div>
                    {sourceUrl ? (
                      <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-2">
                        Перейти к источнику <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : "-"}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Block: Сроки и условия */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-white/90">Сроки и условия</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2 flex flex-col">
                <Label className="text-white/50">Дата окончания</Label>
                {isEditing ? (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start bg-black/20 border-white/10">
                        <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                        {dueDate ? format(dueDate, "PPP", { locale: ru }) : <span>Выберите дату</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 glass-panel" align="start">
                      <Calendar mode="single" selected={dueDate} onSelect={setDueDate} className="bg-card" />
                    </PopoverContent>
                  </Popover>
                ) : (
                  <div className="flex items-center gap-4">
                    <span className="text-white">{dueDate ? format(dueDate, "PPP", { locale: ru }) : "-"}</span>
                    {daysLeft && <span className={clsx("font-bold", daysLeft.color)}>{daysLeft.label}</span>}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Условия оплаты</Label>
                {isEditing ? <Input value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} className="bg-black/20" /> : <div className="text-white">{paymentTerms || "-"}</div>}
              </div>
            </div>
          </section>

          {/* Block: Детали */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-2">
              <List className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-white/90">Детали</h3>
            </div>
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <Label className="text-white/50">Требования</Label>
                {isEditing ? (
                  <Textarea value={requirements} onChange={e => setRequirements(e.target.value)} className="bg-black/20 min-h-[100px]" />
                ) : (
                  <div className="text-white whitespace-pre-wrap bg-white/5 p-4 rounded-xl">{requirements || "-"}</div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Комментарий</Label>
                {isEditing ? (
                  <Textarea value={comment} onChange={e => setComment(e.target.value)} className="bg-black/20 min-h-[100px]" />
                ) : (
                  <div className="text-white whitespace-pre-wrap bg-white/5 p-4 rounded-xl">{comment || "-"}</div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-white/50">Описание (краткое)</Label>
                {isEditing ? (
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} className="bg-black/20 min-h-[100px]" />
                ) : (
                  <div className="text-white whitespace-pre-wrap bg-white/5 p-4 rounded-xl">{description || "-"}</div>
                )}
              </div>
            </div>
          </section>

          {/* Block: Контакты и коммуникация */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-white/90">Контакты и коммуникация</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-white/50">ФИО ответственного</Label>
                  {isEditing ? <Input value={responsiblePerson} onChange={e => setResponsiblePerson(e.target.value)} className="bg-black/20" /> : <div className="text-white flex items-center gap-2"><User className="w-4 h-4 text-primary/50" /> {responsiblePerson || "-"}</div>}
                </div>
                <div className="space-y-2">
                  <Label className="text-white/50">Email</Label>
                  {isEditing ? (
                    <Input value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="bg-black/20" />
                  ) : (
                    <div>
                      {contactEmail ? (
                        <a href={`mailto:${contactEmail}`} className="text-primary hover:underline flex items-center gap-2">
                          <Mail className="w-4 h-4" /> {contactEmail}
                        </a>
                      ) : "-"}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-white/50">Телефон</Label>
                  {isEditing ? (
                    <Input value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="bg-black/20" />
                  ) : (
                    <div>
                      {contactPhone ? (
                        <a href={`tel:${contactPhone}`} className="text-primary hover:underline flex items-center gap-2">
                          <Phone className="w-4 h-4" /> {contactPhone}
                        </a>
                      ) : "-"}
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-white/50">Этапы коммуникации</Label>
                <div className="flex gap-8">
                  <div className="flex items-center gap-3">
                    <Checkbox id="dlg-email" checked={emailComm} onCheckedChange={() => handleToggleComm('email')} className="w-6 h-6" />
                    <Label htmlFor="dlg-email" className="text-lg cursor-pointer">Email</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Checkbox id="dlg-call" checked={callComm} onCheckedChange={() => handleToggleComm('call')} className="w-6 h-6" />
                    <Label htmlFor="dlg-call" className="text-lg cursor-pointer">Call</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Checkbox id="dlg-meet" checked={meetComm} onCheckedChange={() => handleToggleComm('meet')} className="w-6 h-6" />
                    <Label htmlFor="dlg-meet" className="text-lg cursor-pointer">Meet</Label>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Block: Статус */}
          <section className="space-y-6 pb-10">
            <div className="flex items-center gap-3 border-b border-white/5 pb-2">
              <Globe className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-white/90">Статус</h3>
            </div>
            <div className="max-w-xs space-y-2">
              <Label className="text-white/50">Колонка (Статус)</Label>
              {isEditing ? (
                <Select value={columnId} onValueChange={setColumnId}>
                  <SelectTrigger className="bg-black/20 border-white/10">
                    <SelectValue placeholder="Выберите колонку" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    {columns.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <div className="text-white bg-primary/10 px-4 py-2 rounded-xl inline-block border border-primary/20">
                  {columns.find(c => c.id.toString() === columnId)?.title || "-"}
                </div>
              )}
            </div>
          </section>
        </div>

        <DialogFooter className="p-6 border-t border-white/5 bg-black/20 shrink-0">
          <div className="flex justify-between w-full items-center">
            <div className="flex gap-2">
              {tender && (
                <>
                  <Button type="button" variant="ghost" onClick={() => {
                    if (confirm("Удалить этот тендер?")) {
                      deleteTender.mutateAsync(tender.id).then(() => onOpenChange(false));
                    }
                  }} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4 mr-2" /> Удалить
                  </Button>
                  {!tender.isArchived && (
                    <Button type="button" variant="ghost" onClick={() => {
                      archiveTender.mutateAsync(tender.id).then(() => onOpenChange(false));
                    }} className="text-muted-foreground hover:text-white hover:bg-white/5">
                      <Archive className="w-4 h-4 mr-2" /> В архив
                    </Button>
                  )}
                </>
              )}
            </div>
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/10">Отмена</Button>
              {isEditing && (
                <Button onClick={handleSave} disabled={!title.trim() || !dueDate} className="bg-primary text-background hover:bg-primary/90 shadow-xl shadow-primary/20 font-bold px-8">
                  {tender ? "Сохранить" : "Создать тендер"}
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

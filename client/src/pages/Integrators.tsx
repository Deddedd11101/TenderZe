import { useState } from "react";
import { Plus, Trash2, Edit2, Search, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useIntegrators, useCreateIntegrator, useUpdateIntegrator, useDeleteIntegrator } from "../hooks/use-integrators";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const Linkify = ({ text }: { text?: string | null }) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return (
    <>
      {text.split(urlRegex).map((part, i) => 
        urlRegex.test(part) ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
            {part}
          </a>
        ) : part
      )}
    </>
  );
};

export default function Integrators() {
  const { data: integrators = [], isLoading } = useIntegrators();
  const createIntegrator = useCreateIntegrator();
  const updateIntegrator = useUpdateIntegrator();
  const deleteIntegrator = useDeleteIntegrator();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [viewItem, setViewItem] = useState<any>(null);

  // Form state
  const [company, setCompany] = useState("");
  const [emailContact, setEmailContact] = useState(false);
  const [callContact, setCallContact] = useState(false);
  const [meetContact, setMeetContact] = useState(false);
  const [phones, setPhones] = useState<string[]>([""]);
  const [emails, setEmails] = useState<string[]>([""]);
  const [websites, setWebsites] = useState<string[]>([""]);
  const [communication, setCommunication] = useState(""); // UI: "Contacts"
  const [projects, setProjects] = useState("");
  const [clients, setClients] = useState("");
  const [experience, setExperience] = useState("");
  const [cases, setCases] = useState("");

  const filtered = integrators.filter(i => 
    i.company.toLowerCase().includes(search.toLowerCase())
  );

  const openDialog = (item?: any) => {
    if (item) {
      setEditingItem(item);
      setCompany(item.company);
      setEmailContact(item.emailContact);
      setCallContact(item.callContact);
      setMeetContact(item.meetContact);
      setPhones(item.phones && item.phones.length > 0 ? item.phones : [""]);
      setEmails(item.emails && item.emails.length > 0 ? item.emails : [""]);
      setWebsites(item.websites && item.websites.length > 0 ? item.websites : [""]);
      setCommunication(item.communication || "");
      setProjects(item.projects || "");
      setClients(item.clients || "");
      setExperience(item.experience || "");
      setCases(item.cases || "");
    } else {
      setEditingItem(null);
      setCompany("");
      setEmailContact(false);
      setCallContact(false);
      setMeetContact(false);
      setPhones([""]);
      setEmails([""]);
      setWebsites([""]);
      setCommunication("");
      setProjects("");
      setClients("");
      setExperience("");
      setCases("");
    }
    setDialogOpen(true);
  };

  const openViewDialog = (item: any) => {
    setViewItem(item);
    setViewDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      company,
      emailContact,
      callContact,
      meetContact,
      phones: phones.filter(p => p.trim() !== ""),
      emails: emails.filter(e => e.trim() !== ""),
      websites: websites.filter(w => w.trim() !== ""),
      communication: communication || null,
      projects: projects || null,
      clients: clients || null,
      experience: experience || null,
      cases: cases || null
    };

    if (editingItem) {
      await updateIntegrator.mutateAsync({ id: editingItem.id, ...payload });
    } else {
      await createIntegrator.mutateAsync(payload);
    }
    setDialogOpen(false);
  };

  const toggleContact = async (item: any, type: 'email' | 'call' | 'meet') => {
    const field = type === 'email' ? 'emailContact' : type === 'call' ? 'callContact' : 'meetContact';
    await updateIntegrator.mutateAsync({
      id: item.id,
      [field]: !item[field]
    });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Удалить интегратора?")) {
      await deleteIntegrator.mutateAsync(id);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-display font-bold text-white">Интеграторы</h2>
        <Button onClick={() => openDialog()} className="bg-primary text-background hover:bg-primary/90 rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          Добавить интегратора
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Поиск компаний..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-card/50 border-white/5 rounded-xl h-12"
        />
      </div>

      <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-white/70">Компания</TableHead>
              <TableHead className="text-white/70">Контакты</TableHead><TableHead className="text-white/70">Коммуникация</TableHead>
              <TableHead className="text-white/70">Проекты</TableHead>
              <TableHead className="text-white/70">Клиенты</TableHead>
              <TableHead className="text-white/70">Опыт</TableHead>
              <TableHead className="text-white/70">Кейсы</TableHead>
              <TableHead className="text-right text-white/70">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item) => (
              <TableRow key={item.id} className="border-white/5 hover:bg-white/5 cursor-pointer" onClick={() => openViewDialog(item)}>
                <TableCell className="font-medium text-white">{item.company}</TableCell>
                <TableCell>
                  <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={item.emailContact} onCheckedChange={() => toggleContact(item, 'email')} />
                      <span className={item.emailContact ? "text-primary text-xs" : "text-white/20 text-xs"}>Email</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={item.callContact} onCheckedChange={() => toggleContact(item, 'call')} />
                      <span className={item.callContact ? "text-primary text-xs" : "text-white/20 text-xs"}>Call</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={item.meetContact} onCheckedChange={() => toggleContact(item, 'meet')} />
                      <span className={item.meetContact ? "text-primary text-xs" : "text-white/20 text-xs"}>Meet</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="max-w-[150px] truncate text-white/70"><Linkify text={item.communication} /></TableCell>
                <TableCell className="max-w-[150px] truncate text-white/70">{item.projects}</TableCell>
                <TableCell className="max-w-[150px] truncate text-white/70">{item.clients}</TableCell>
                <TableCell className="max-w-[150px] truncate text-white/70">{item.experience}</TableCell>
                <TableCell className="max-w-[150px] truncate text-white/70">{item.cases}</TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/20 text-white/70 hover:text-primary" onClick={() => openViewDialog(item)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/20 text-white/70 hover:text-primary" onClick={() => openDialog(item)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-destructive/20 text-white/70 hover:text-destructive" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[800px] glass-panel border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-primary">
              {editingItem ? "Редактировать интегратора" : "Добавить интегратора"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Компания</Label>
                <Input value={company} onChange={e => setCompany(e.target.value)} className="bg-black/20 border-white/10" />
              </div>

              <div className="space-y-3">
                <Label>Коммуникация (этапы)</Label>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox id="email" checked={emailContact} onCheckedChange={(v) => setEmailContact(!!v)} />
                    <Label htmlFor="email" className="cursor-pointer text-sm">Email</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="call" checked={callContact} onCheckedChange={(v) => setCallContact(!!v)} />
                    <Label htmlFor="call" className="cursor-pointer text-sm">Call</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="meet" checked={meetContact} onCheckedChange={(v) => setMeetContact(!!v)} />
                    <Label htmlFor="meet" className="cursor-pointer text-sm">Meet</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Телефоны</Label>
                {phones.map((phone, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input 
                      value={phone} 
                      onChange={e => {
                        const newPhones = [...phones];
                        newPhones[idx] = e.target.value;
                        setPhones(newPhones);
                      }} 
                      className="bg-black/20 border-white/10"
                      placeholder="+7..."
                    />
                    {phones.length > 1 && (
                      <Button size="icon" variant="ghost" className="shrink-0" onClick={() => setPhones(phones.filter((_, i) => i !== idx))}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full border-white/10" onClick={() => setPhones([...phones, ""])}>
                  <Plus className="w-4 h-4 mr-2" /> Добавить номер
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Почты</Label>
                {emails.map((email, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input 
                      value={email} 
                      onChange={e => {
                        const newEmails = [...emails];
                        newEmails[idx] = e.target.value;
                        setEmails(newEmails);
                      }} 
                      className="bg-black/20 border-white/10"
                      placeholder="email@..."
                    />
                    {emails.length > 1 && (
                      <Button size="icon" variant="ghost" className="shrink-0" onClick={() => setEmails(emails.filter((_, i) => i !== idx))}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full border-white/10" onClick={() => setEmails([...emails, ""])}>
                  <Plus className="w-4 h-4 mr-2" /> Добавить почту
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Сайты</Label>
                {websites.map((site, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input 
                      value={site} 
                      onChange={e => {
                        const newWebsites = [...websites];
                        newWebsites[idx] = e.target.value;
                        setWebsites(newWebsites);
                      }} 
                      className="bg-black/20 border-white/10"
                      placeholder="https://..."
                    />
                    {websites.length > 1 && (
                      <Button size="icon" variant="ghost" className="shrink-0" onClick={() => setWebsites(websites.filter((_, i) => i !== idx))}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full border-white/10" onClick={() => setWebsites([...websites, ""])}>
                  <Plus className="w-4 h-4 mr-2" /> Добавить сайт
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Коммуникация (текст)</Label>
                <Textarea value={communication} onChange={e => setCommunication(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
              </div>
              <div className="space-y-2">
                <Label>Проекты</Label>
                <Textarea value={projects} onChange={e => setProjects(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
              </div>
              <div className="space-y-2">
                <Label>Клиенты</Label>
                <Textarea value={clients} onChange={e => setClients(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
              </div>
              <div className="space-y-2">
                <Label>Опыт</Label>
                <Textarea value={experience} onChange={e => setExperience(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
              </div>
              <div className="space-y-2">
                <Label>Кейсы</Label>
                <Textarea value={cases} onChange={e => setCases(e.target.value)} className="bg-black/20 border-white/10 min-h-[80px]" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="border-white/10">Отмена</Button>
            <Button onClick={handleSave} className="bg-primary text-background hover:bg-primary/90" disabled={!company.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[800px] glass-panel border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-primary">{viewItem?.company}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4 pb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Checkbox checked={viewItem?.emailContact} disabled />
                  <Label className="text-sm">Email</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox checked={viewItem?.callContact} disabled />
                  <Label className="text-sm">Call</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox checked={viewItem?.meetContact} disabled />
                  <Label className="text-sm">Meet</Label>
                </div>
              </div>

              {viewItem?.phones && viewItem.phones.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Телефоны</Label>
                  <div className="space-y-1">
                    {viewItem.phones.map((p: string, i: number) => (
                      <div key={i} className="text-white text-sm">{p}</div>
                    ))}
                  </div>
                </div>
              )}

              {viewItem?.emails && viewItem.emails.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Email</Label>
                  <div className="space-y-1">
                    {viewItem.emails.map((e: string, i: number) => (
                      <div key={i} className="text-white text-sm">{e}</div>
                    ))}
                  </div>
                </div>
              )}

              {viewItem?.websites && viewItem.websites.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Сайты</Label>
                  <div className="space-y-1">
                    {viewItem.websites.map((w: string, i: number) => (
                      <div key={i} className="text-white text-sm">
                        <a href={w.startsWith('http') ? w : `https://${w}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {w}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Коммуникация (текст)</Label>
                <div className="text-white whitespace-pre-wrap text-sm"><Linkify text={viewItem?.communication} /></div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Проекты</Label>
                <div className="text-white whitespace-pre-wrap text-sm">{viewItem?.projects || "-"}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Клиенты</Label>
                <div className="text-white whitespace-pre-wrap text-sm">{viewItem?.clients || "-"}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Опыт</Label>
                <div className="text-white whitespace-pre-wrap text-sm">{viewItem?.experience || "-"}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Кейсы</Label>
                <div className="text-white whitespace-pre-wrap text-sm">{viewItem?.cases || "-"}</div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button className="bg-primary text-background hover:bg-primary/90" onClick={() => setViewDialogOpen(false)}>Закрыть</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

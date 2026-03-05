import { useState } from "react";
import { Plus, Trash2, Edit2, Search, Eye, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useIntegrators, useCreateIntegrator, useUpdateIntegrator, useDeleteIntegrator } from "../hooks/use-integrators";
import { useIntegratorTabs, useCreateIntegratorTab, useUpdateIntegratorTab, useDeleteIntegratorTab } from "../hooks/use-integrator-tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { api } from "@shared/routes";

const REACTIONS = [
  { id: 'интересно', label: 'Интересно', color: 'bg-green-500/20 text-green-500 border-green-500/20' },
  { id: 'отказ', label: 'Отказ', color: 'bg-red-500/20 text-red-500 border-red-500/20' },
  { id: 'отложено', label: 'Отложено', color: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/20' },
];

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
  const queryClient = useQueryClient();
  const { data: integrators = [], isLoading } = useIntegrators();
  const { data: tabs = [] } = useIntegratorTabs();
  const createIntegrator = useCreateIntegrator();
  const updateIntegrator = useUpdateIntegrator();
  const deleteIntegrator = useDeleteIntegrator();

  const createTab = useCreateIntegratorTab();
  const updateTab = useUpdateIntegratorTab();
  const deleteTab = useDeleteIntegratorTab();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [tabDialogOpen, setTabDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [viewItem, setViewItem] = useState<any>(null);
  const [editingTab, setEditingTab] = useState<any>(null);
  const [tabTitle, setTabTitle] = useState("");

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

  const filtered = integrators.filter(i => {
    const matchesSearch = i.company.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === "all" || i.tabId === Number(activeTab);
    return matchesSearch && matchesTab;
  });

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

  const openTabDialog = (tab?: any) => {
    if (tab) {
      setEditingTab(tab);
      setTabTitle(tab.title);
    } else {
      setEditingTab(null);
      setTabTitle("");
    }
    setTabDialogOpen(true);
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
      cases: cases || null,
      tabId: editingItem ? editingItem.tabId : (activeTab !== "all" ? Number(activeTab) : null)
    };

    if (editingItem) {
      await updateIntegrator.mutateAsync({ id: editingItem.id, ...payload });
    } else {
      await createIntegrator.mutateAsync(payload);
    }
    setDialogOpen(false);
  };

  const handleSaveTab = async () => {
    if (editingTab) {
      await updateTab.mutateAsync({ id: editingTab.id, title: tabTitle, order: editingTab.order });
    } else {
      await createTab.mutateAsync({ title: tabTitle, order: tabs.length });
    }
    setTabDialogOpen(false);
  };

  const toggleContact = async (item: any, type: 'email' | 'call' | 'meet') => {
    const field = type === 'email' ? 'emailContact' : type === 'call' ? 'callContact' : 'meetContact';
    await updateIntegrator.mutateAsync({
      id: item.id,
      [field]: !item[field]
    });
  };

  const handleReaction = async (item: any, reaction: string | null) => {
    await updateIntegrator.mutateAsync({
      id: item.id,
      reaction: item.reaction === reaction ? null : reaction
    });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Удалить интегратора?")) {
      await deleteIntegrator.mutateAsync(id);
    }
  };

  const handleDeleteTab = async (id: number) => {
    if (confirm("Удалить вкладку? Все записи останутся, но не будут привязаны к этой вкладке.")) {
      await deleteTab.mutateAsync(id);
    }
  };

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleBulkDelete = async () => {
    if (confirm(`Удалить ${selectedIds.length} записей?`)) {
      try {
        const res = await fetch("/api/integrators/bulk-delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: selectedIds }),
        });
        if (res.ok) {
          queryClient.invalidateQueries({ queryKey: [api.integrators.list.path] });
          setSelectedIds([]);
        }
      } catch (err) {
        console.error("Error deleting integrators:", err);
      }
    }
  };

  const handleBulkMove = async (tabId: number | null) => {
    try {
      const res = await fetch("/api/integrators/bulk-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, tabId }),
      });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: [api.integrators.list.path] });
        setSelectedIds([]);
      }
    } catch (err) {
      console.error("Error moving integrators:", err);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-display font-bold text-white">Интеграторы</h2>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <div className="flex gap-2 mr-4">
              <Button variant="destructive" onClick={handleBulkDelete} className="rounded-xl">
                Удалить ({selectedIds.length})
              </Button>
              <div className="relative group">
                <Button variant="outline" className="border-white/10 text-white rounded-xl">
                  Переместить
                </Button>
                <div className="absolute hidden group-hover:block bg-card border border-white/10 rounded-xl mt-1 z-50 min-w-[150px]">
                   <button onClick={() => handleBulkMove(null)} className="w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm">Без вкладки</button>
                   {tabs.map(t => (
                     <button key={t.id} onClick={() => handleBulkMove(t.id)} className="w-full text-left px-4 py-2 hover:bg-white/5 text-white text-sm">{t.title}</button>
                   ))}
                </div>
              </div>
            </div>
          )}
          <Button onClick={() => openTabDialog()} variant="outline" className="border-white/10 text-white hover:bg-white/5 rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Вкладка
          </Button>
          <Button onClick={() => openDialog()} className="bg-primary text-background hover:bg-primary/90 rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Добавить интегратора
          </Button>
        </div>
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <TabsList className="bg-card/50 border border-white/5 p-1 rounded-xl h-11">
            <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-background">
              Все
            </TabsTrigger>
            {tabs.map(tab => (
              <div key={tab.id} className="group relative flex items-center">
                <TabsTrigger value={String(tab.id)} className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-background pr-8">
                  {tab.title}
                </TabsTrigger>
                <div className="absolute right-1 flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-white/50 hover:text-white" onClick={(e) => { e.stopPropagation(); openTabDialog(tab); }}>
                    <Edit2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </TabsList>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="w-10">
                    <Checkbox checked={selectedIds.length === filtered.length && filtered.length > 0} onCheckedChange={(checked) => {
                      if (checked) setSelectedIds(filtered.map(f => f.id));
                      else setSelectedIds([]);
                    }} />
                  </TableHead>
                  <TableHead className="text-white/70">Компания</TableHead>
                  <TableHead className="text-white/70">Реакция</TableHead>
                  <TableHead className="text-white/70">Коммуникация</TableHead>
                  <TableHead className="text-white/70">Проекты</TableHead>
                  <TableHead className="text-white/70">Клиенты</TableHead>
                  <TableHead className="text-white/70">Опыт</TableHead>
                  <TableHead className="text-white/70">Кейсы</TableHead>
                  <TableHead className="text-right text-white/70">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id} className="border-white/5 hover:bg-white/5 cursor-pointer">
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selectedIds.includes(item.id)} onCheckedChange={() => toggleSelect(item.id)} />
                    </TableCell>
                    <TableCell className="font-medium text-white" onClick={() => openViewDialog(item)}>
                      <div className="flex flex-col gap-1">
                        <span>{item.company}</span>
                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-1">
                            <Checkbox checked={item.emailContact} onCheckedChange={() => toggleContact(item, 'email')} className="h-3 w-3" />
                            <span className={item.emailContact ? "text-primary text-[10px]" : "text-white/20 text-[10px]"}>Email</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Checkbox checked={item.callContact} onCheckedChange={() => toggleContact(item, 'call')} className="h-3 w-3" />
                            <span className={item.callContact ? "text-primary text-[10px]" : "text-white/20 text-[10px]"}>Call</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Checkbox checked={item.meetContact} onCheckedChange={() => toggleContact(item, 'meet')} className="h-3 w-3" />
                            <span className={item.meetContact ? "text-primary text-[10px]" : "text-white/20 text-[10px]"}>Meet</span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1">
                        {REACTIONS.map(r => (
                          <Badge 
                            key={r.id} 
                            variant="outline" 
                            className={`cursor-pointer transition-all px-2 py-0 text-[10px] ${item.reaction === r.id ? r.color + " border-current" : "bg-white/5 text-white/40 border-transparent hover:bg-white/10"}`}
                            onClick={() => handleReaction(item, r.id)}
                          >
                            {r.label}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[150px] truncate text-white/70" onClick={() => openViewDialog(item)}><Linkify text={item.communication} /></TableCell>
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
        </TabsContent>
      </Tabs>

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

      <Dialog open={tabDialogOpen} onOpenChange={setTabDialogOpen}>
        <DialogContent className="glass-panel border-white/10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-primary">
              {editingTab ? "Редактировать вкладку" : "Добавить вкладку"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Название вкладки</Label>
              <Input value={tabTitle} onChange={e => setTabTitle(e.target.value)} className="bg-black/20 border-white/10" placeholder="Название..." />
            </div>
          </div>
          <DialogFooter className="flex justify-between sm:justify-between items-center w-full">
            <div>
              {editingTab && (
                <Button variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => { handleDeleteTab(editingTab.id); setTabDialogOpen(false); }}>
                  <Trash2 className="w-4 h-4 mr-2" /> Удалить
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setTabDialogOpen(false)} className="border-white/10">Отмена</Button>
              <Button onClick={handleSaveTab} className="bg-primary text-background hover:bg-primary/90" disabled={!tabTitle.trim()}>Сохранить</Button>
            </div>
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

              {viewItem?.reaction && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Реакция</Label>
                  <div>
                    <Badge variant="outline" className={REACTIONS.find(r => r.id === viewItem.reaction)?.color}>
                      {REACTIONS.find(r => r.id === viewItem.reaction)?.label}
                    </Badge>
                  </div>
                </div>
              )}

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

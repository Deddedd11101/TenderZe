import { useState } from "react";
import { Plus, Trash2, Edit2, Check, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useIntegrators, useCreateIntegrator, useUpdateIntegrator, useDeleteIntegrator } from "../hooks/use-integrators";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Integrators() {
  const { data: integrators = [], isLoading } = useIntegrators();
  const createIntegrator = useCreateIntegrator();
  const updateIntegrator = useUpdateIntegrator();
  const deleteIntegrator = useDeleteIntegrator();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form state
  const [company, setCompany] = useState("");
  const [emailContact, setEmailContact] = useState(false);
  const [callContact, setCallContact] = useState(false);
  const [meetContact, setMeetContact] = useState(false);
  const [communication, setCommunication] = useState("");
  const [projects, setProjects] = useState("");
  const [clients, setClients] = useState("");
  const [experience, setExperience] = useState("");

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
      setCommunication(item.communication || "");
      setProjects(item.projects || "");
      setClients(item.clients || "");
      setExperience(item.experience || "");
    } else {
      setEditingItem(null);
      setCompany("");
      setEmailContact(false);
      setCallContact(false);
      setMeetContact(false);
      setCommunication("");
      setProjects("");
      setClients("");
      setExperience("");
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      company,
      emailContact,
      callContact,
      meetContact,
      communication,
      projects,
      clients,
      experience
    };

    if (editingItem) {
      await updateIntegrator.mutateAsync({ id: editingItem.id, ...payload });
    } else {
      await createIntegrator.mutateAsync(payload);
    }
    setDialogOpen(false);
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
              <TableHead className="text-white/70">Контакты</TableHead>
              <TableHead className="text-white/70">Коммуникация</TableHead>
              <TableHead className="text-white/70">Проекты</TableHead>
              <TableHead className="text-white/70">Клиенты</TableHead>
              <TableHead className="text-white/70">Опыт</TableHead>
              <TableHead className="text-right text-white/70">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item) => (
              <TableRow key={item.id} className="border-white/5 hover:bg-white/5">
                <TableCell className="font-medium text-white">{item.company}</TableCell>
                <TableCell>
                  <div className="flex gap-3">
                    <span className={item.emailContact ? "text-primary" : "text-white/20"}>Email</span>
                    <span className={item.callContact ? "text-primary" : "text-white/20"}>Call</span>
                    <span className={item.meetContact ? "text-primary" : "text-white/20"}>Meet</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-white/70">{item.communication}</TableCell>
                <TableCell className="max-w-[200px] truncate text-white/70">{item.projects}</TableCell>
                <TableCell className="max-w-[200px] truncate text-white/70">{item.clients}</TableCell>
                <TableCell className="max-w-[200px] truncate text-white/70">{item.experience}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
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
            {filtered.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  Интеграторы не найдены
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[600px] glass-panel border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-primary">
              {editingItem ? "Редактировать интегратора" : "Добавить интегратора"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Компания</Label>
              <Input value={company} onChange={e => setCompany(e.target.value)} className="bg-black/20 border-white/10" />
            </div>
            <div className="space-y-3">
              <Label>Контакты</Label>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <Checkbox id="email" checked={emailContact} onCheckedChange={(v) => setEmailContact(!!v)} />
                  <Label htmlFor="email" className="cursor-pointer">Email</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="call" checked={callContact} onCheckedChange={(v) => setCallContact(!!v)} />
                  <Label htmlFor="call" className="cursor-pointer">Call</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="meet" checked={meetContact} onCheckedChange={(v) => setMeetContact(!!v)} />
                  <Label htmlFor="meet" className="cursor-pointer">Meet</Label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Коммуникация</Label>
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="border-white/10">Отмена</Button>
            <Button onClick={handleSave} className="bg-primary text-background hover:bg-primary/90" disabled={!company.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from "../hooks/use-customers";
import { useTenders } from "../hooks/use-tenders";
import { Badge } from "@/components/ui/badge";

export function CustomersSheet() {
  const { data: customers = [] } = useCustomers();
  const { data: tenders = [] } = useTenders();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createCustomer.mutateAsync({ name: newName });
    setNewName("");
  };

  const startEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditName(name);
  };

  const saveEdit = async (id: number) => {
    if (!editName.trim()) return;
    await updateCustomer.mutateAsync({ id, name: editName });
    setEditingId(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Вы уверены, что хотите удалить этого заказчика?")) {
      await deleteCustomer.mutateAsync(id);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="border-white/10 hover:bg-white/5 gap-2 transition-all duration-300">
          <Users className="w-4 h-4 text-primary" />
          Заказчики
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] glass-panel border-l-white/10 flex flex-col h-full">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-2xl font-display text-primary">Управление заказчиками</SheetTitle>
        </SheetHeader>

        <div className="flex gap-2 mb-6">
          <Input 
            placeholder="Новый заказчик..." 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            className="bg-black/20 border-white/10 focus-visible:ring-primary"
          />
          <Button 
            onClick={handleCreate} 
            disabled={!newName.trim() || createCustomer.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <Input 
          placeholder="Поиск заказчиков..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 bg-black/20 border-white/10"
        />

        <div className="flex-1 overflow-y-auto scrollbar-custom space-y-2 pr-2">
          {filteredCustomers.length === 0 ? (
            <div className="text-center text-muted-foreground mt-10">Заказчики не найдены</div>
          ) : (
            filteredCustomers.map(customer => {
              const tenderCount = tenders.filter(t => t.customerId === customer.id).length;
              
              return (
                <div key={customer.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                  {editingId === customer.id ? (
                    <div className="flex items-center gap-2 flex-1 mr-2">
                      <Input 
                        value={editName} 
                        onChange={(e) => setEditName(e.target.value)} 
                        className="h-8 bg-black/40 border-primary/50 focus-visible:ring-1 focus-visible:ring-primary"
                        autoFocus
                      />
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-green-400 hover:text-green-300 hover:bg-green-400/20" onClick={() => saveEdit(customer.id)}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={() => setEditingId(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 overflow-hidden">
                        <span className="font-medium truncate">{customer.name}</span>
                        {tenderCount > 0 && (
                          <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/30 text-xs">
                            {tenderCount}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={() => startEdit(customer.id, customer.name)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/20" onClick={() => handleDelete(customer.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

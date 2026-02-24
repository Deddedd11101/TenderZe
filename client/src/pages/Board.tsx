import { KanbanBoard } from "../components/KanbanBoard";
import { CustomersSheet } from "../components/CustomersSheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { TenderDialog } from "../components/TenderDialog";

export default function Board() {
  const [tenderDialogOpen, setTenderDialogOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden relative">
      {/* Decorative background glows */}
      <div className="absolute top-0 left-[20%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-50 pointer-events-none" />
      <div className="absolute bottom-0 right-[10%] w-[600px] h-[600px] bg-accent/10 rounded-full blur-[150px] opacity-40 pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-background/50 backdrop-blur-md relative z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="font-display font-bold text-background text-xl">T</span>
          </div>
          <h1 className="text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            Tender Board
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <CustomersSheet />
          <Button 
            onClick={() => setTenderDialogOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 rounded-xl px-5"
          >
            <Plus className="w-4 h-4 mr-2" />
            Добавить тендер
          </Button>
        </div>
      </header>

      {/* Main Board Area */}
      <KanbanBoard />

      <TenderDialog 
        open={tenderDialogOpen} 
        onOpenChange={setTenderDialogOpen} 
      />
    </div>
  );
}

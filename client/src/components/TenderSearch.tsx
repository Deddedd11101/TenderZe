import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TenderSearchProps {
  onSearch: (search: string) => void;
}

export function TenderSearch({ onSearch }: TenderSearchProps) {
  const [search, setSearch] = useState('');
  const searchLetters = 'Поиск'.split('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    onSearch(value);
  };

  const handleClear = () => {
    setSearch('');
    onSearch('');
  };

  return (
    <div className="flex items-center gap-2">
      {/* Animated Search Input */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={handleChange}
          required
          className="w-96 bg-transparent border-0 border-b-2 border-white/50 block px-0 py-[15px] text-base text-white focus:outline-0 focus:border-primary transition-colors peer"
          placeholder=""
          autoComplete="off"
        />
        <label className="absolute left-0 top-[15px] pointer-events-none">
          {searchLetters.map((letter, index) => (
            <span
              key={index}
              className="inline-block text-sm text-white transition-all duration-300"
              style={{
                transitionDelay: `${index * 50}ms`,
              }}
            >
              {letter}
            </span>
          ))}
        </label>
        <style>{`
          input:focus + label span,
          input:valid + label span {
            color: #22c55e;
            transform: translateY(-30px);
          }
        `}</style>
      </div>

      {/* Clear Button */}
      {search && (
        <Button
          onClick={handleClear}
          variant="ghost"
          size="icon"
          className="h-10 w-10 text-white/70 hover:text-white hover:bg-destructive/20"
          title="Очистить поиск"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

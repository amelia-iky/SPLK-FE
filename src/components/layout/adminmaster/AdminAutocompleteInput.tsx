import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export interface AdminAutocompleteOption {
  id: number | string;
  label: string;
  subtitle?: string;
}

interface AdminAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (option: AdminAutocompleteOption) => void;
  options: AdminAutocompleteOption[];
  placeholder?: string;
  required?: boolean;
  emptyText?: string;
}

export default function AdminAutocompleteInput({
  value,
  onChange,
  onSelect,
  options,
  placeholder,
  required,
  emptyText = 'Tidak ada saran yang cocok — Anda tetap dapat mengetik manual.',
}: AdminAutocompleteInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const filteredOptions = useMemo(() => {
    const keyword = value.trim().toLowerCase();
    if (!keyword) return options.slice(0, 20);
    return options
      .filter(
        (opt) =>
          opt.label.toLowerCase().includes(keyword) ||
          (opt.subtitle && opt.subtitle.toLowerCase().includes(keyword)),
      )
      .slice(0, 20);
  }, [options, value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectOption = (option: AdminAutocompleteOption) => {
    onChange(option.label);
    onSelect?.(option);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!isOpen) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
    } else if (event.key === 'Enter' && activeIndex >= 0 && filteredOptions[activeIndex]) {
      event.preventDefault();
      handleSelectOption(filteredOptions[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
      />

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-[60] mt-1 max-h-48 overflow-y-auto rounded-md border border-[#B8CCFF] bg-white py-1 shadow-lg"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, idx) => (
              <button
                key={`${option.id}-${option.label}`}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectOption(option);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full flex-col px-3 py-2 text-left transition ${
                  idx === activeIndex
                    ? 'bg-[#EEF4FF] text-[#172943]'
                    : 'text-[#354760] hover:bg-[#F4F7FC]'
                }`}
              >
                <span className="text-[12px] font-medium">{option.label}</span>
                {option.subtitle && (
                  <span className="text-[10px] text-[#71819B]">
                    {option.subtitle}
                  </span>
                )}
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-[11px] text-[#71819B]">
              {emptyText}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

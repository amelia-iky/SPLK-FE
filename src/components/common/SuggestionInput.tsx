import { useState } from 'react';

interface SuggestionInputProps {
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function SuggestionInput({
  value,
  onChange,
  suggestions,
  placeholder,
  className = '',
  disabled = false,
  required = false,
}: SuggestionInputProps) {
  const [open, setOpen] = useState(false);

  const filtered = suggestions
    .filter((s) => s.trim() !== '')
    .filter((s) => s.toLowerCase().includes(value.trim().toLowerCase()))
    .slice(0, 8);

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        className={className}
        disabled={disabled}
        required={required}
      />
      {open && !disabled && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-44 w-full overflow-y-auto rounded-md border border-[#D6E0EF] bg-white py-1 text-[12px] shadow-lg">
          {filtered.map((item) => (
            <li key={item}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(item);
                  setOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-[#354760] hover:bg-[#EEF4FF] hover:text-[#3569F6]"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

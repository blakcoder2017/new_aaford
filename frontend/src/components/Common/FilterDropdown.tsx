// src/components/Common/FilterDropdown.tsx
import React from 'react';
// import { ChevronDown } from 'lucide-react'; // You might still want this for custom styling, but react-select provides its own indicator
import Select from 'react-select'; // Import Select from react-select

interface FilterDropdownProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string; // Added for better usability with react-select
}

type OptionType = { value: string; label: string };

const FilterDropdown: React.FC<FilterDropdownProps> = ({ label, options, value, onChange, placeholder }) => {
  // react-select expects options to be in the format { value: '...', label: '...' }
  const formattedOptions: OptionType[] = options.map(option => ({
    value: option,
    label: option,
  }));

  // Find the currently selected option based on the value prop
  // If value is an empty string, react-select will display the placeholder
  const selectedOption = formattedOptions.find(option => option.value === value) || null;

  const handleChange = (selected: OptionType | null) => {
    // When an option is selected, react-select passes the full option object.
    // When cleared, it passes null.
    onChange(selected ? selected.value : ''); // Pass an empty string if nothing is selected (e.g., clear button clicked)
  };

  return (
    <div className="relative">
      {/* You can keep a label outside if needed, or rely on react-select's placeholder */}
      {/* <label className="text-sm font-medium text-gray-700 sr-only">{label}</label> // sr-only for accessibility if placeholder is enough */}
      <Select
        options={formattedOptions}
        value={selectedOption}
        onChange={handleChange}
        isClearable={true} // Allows clearing the selection
        isSearchable={true} // Enables search functionality
        placeholder={placeholder || `Select ${label}`} // Use placeholder for initial text
        className="react-select-container" // For external styling (tailwind-merge, etc.)
        classNamePrefix="react-select" // For styling internal elements
        // You can add more props for custom styling or behavior as needed
        // For example, to match Shadcn-like appearance:
        styles={{
          control: (base) => ({
            ...base,
            borderColor: 'hsl(214.3 31.6% 91.4%)', // gray-300
            borderRadius: '0.5rem', // rounded-lg
            boxShadow: 'none',
            '&:hover': {
              borderColor: 'hsl(214.3 31.6% 91.4%)',
            },
            '&.react-select__control--is-focused': {
              borderColor: 'hsl(221.2 83.2% 53.3%)', // blue-500
              boxShadow: '0 0 0 2px hsl(221.2 83.2% 53.3%)',
            },
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isFocused ? 'hsl(210 40% 96.1%)' : 'transparent', // gray-100
            color: 'hsl(222.2 47.4% 11.2%)', // text-gray-900
            '&:active': {
              backgroundColor: 'hsl(210 40% 96.1%)',
            },
          }),
          menu: (base) => ({
            ...base,
            borderRadius: '0.5rem',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', // shadow-md
            border: '1px solid hsl(214.3 31.6% 91.4%)', // border-gray-200
          }),
        }}
      />
      {/* Remove the custom ChevronDown if react-select's default is sufficient */}
      {/* <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" /> */}
    </div>
  );
};

export default FilterDropdown;
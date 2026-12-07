import { forwardRef, SelectHTMLAttributes, useId } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly string[];
  placeholder?: string;
  error?: string;
}

// Same look as <Input />.
const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, options, placeholder = "Select", error, className = "", id, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className="space-y-2">
        <label htmlFor={selectId} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          {...props}
          className={`w-full rounded-lg bg-background text-foreground outline-none transition-colors mt-1 h-12 px-3 ${error ? "border border-destructive focus:border-destructive" : "border border-border focus:border-primary"} ${className}`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {error && <p className="text-destructive text-sm">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";

export default Select;

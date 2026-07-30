interface CheckboxOption<T extends string | number> {
  value: T;
  label: string;
}

interface CheckboxGroupProps<T extends string | number> {
  options: CheckboxOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  name: string;
}

export function CheckboxGroup<T extends string | number>({ options, value, onChange, name }: CheckboxGroupProps<T>) {
  const toggle = (optionValue: T) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  return (
    <div className="checkbox-group">
      {options.map((option) => (
        <label className="checkbox-row" key={option.value}>
          <input
            type="checkbox"
            name={name}
            checked={value.includes(option.value)}
            onChange={() => toggle(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

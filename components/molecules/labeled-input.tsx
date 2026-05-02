import { cn } from '@/lib/cn';

type LabeledInputProps = {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  className?: string;
  onChange: (value: string) => void;
};

export const LabeledInput = ({
  id,
  label,
  value,
  placeholder,
  className,
  onChange,
}: LabeledInputProps) => (
  <>
    <label className="block text-sm font-semibold text-chip-wait-text" htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn('input-field', className)}
      placeholder={placeholder}
    />
  </>
);

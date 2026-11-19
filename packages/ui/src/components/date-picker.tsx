import { ar, formatDate, localeConfig } from '@app/shared';
import { Button } from '@app/ui/components/ui/button';
import { Calendar } from '@app/ui/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@app/ui/components/ui/popover';
import { cn } from '@app/ui/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { ar as arabicLocale } from 'react-day-picker/locale';

interface DatePickerProps {
  id?: string;
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = ar.common.pickDate,
  disabled,
  className,
}: DatePickerProps) {
  // TODO(baraa): render a Hijri-aware calendar grid when localeConfig.calendar is 'hijri'.
  const formatted = value ? formatDate(value) : null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          data-calendar-type={localeConfig.calendar}
          data-empty={value === undefined}
          className={cn(
            'w-full justify-start text-start font-normal data-[empty=true]:text-muted-foreground',
            className,
          )}
        >
          <CalendarIcon />
          {formatted ?? placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar mode="single" selected={value} onSelect={onChange} locale={arabicLocale} />
      </PopoverContent>
    </Popover>
  );
}

export type { DatePickerProps };

"use client";

import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import moment from "moment";
import Flatpickr from "react-flatpickr";

interface IDatePicker {
  mode?: "single" | "multiple" | "range" | "time";
  defaultValue?: Date;
  onChange?: (date?: Date, date2?: Date) => void;
  placeholder?: string;
  className?: string;
  enableTime?: boolean;
  value?:
    | string
    | Date
    | number
    | ReadonlyArray<string | Date | number>
    | undefined;
}

function DatePicker(props: IDatePicker) {
  const {
    mode = "single",
    defaultValue,
    onChange,
    placeholder,
    className,
    value,
    enableTime = false,
  } = props;

  const dateFormat = enableTime ? "DD/MM/YYYY HH:mm" : "DD/MM/YYYY";

  return (
    <div
      className={cn(
        "relative h-9 w-52 rounded-md border border-input bg-card text-base transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        enableTime && "w-64",
        className,
      )}
    >
      <CalendarDays className="absolute top-3 left-2" size={17} />
      <Flatpickr
        value={value as any}
        options={{
          formatDate: (date) => moment(date).format(dateFormat),
          mode: mode,
          enableTime: enableTime,
          time_24hr: true,
          allowInput: false,
        }}
        className="h-9 w-full rounded-md border border-input pr-2 pl-8 placeholder:text-black text-sm"
        defaultValue={
          defaultValue
            ? moment(defaultValue).format(
                enableTime ? "YYYY-MM-DD HH:mm" : "YYYY-MM-DD",
              )
            : undefined
        }
        placeholder={placeholder ?? (enableTime ? "Chọn ngày & giờ" : "Chọn ngày")}
        onChange={(e) => onChange?.(e[0], e[1])}
      />
    </div>
  );
}

export { DatePicker };
import { Calendar } from '@/components/ui/calendar'
import { addDaysTo, mondayOf, parseDate } from '@/lib/week-dates'

const weekOf = (monday: string) => ({
  from: parseDate(monday),
  to: parseDate(addDaysTo(monday, 6)),
})

const selectedWeek = (monday?: string) =>
  monday
    ? {
        range_start: parseDate(monday),
        range_middle: {
          from: parseDate(addDaysTo(monday, 1)),
          to: parseDate(addDaysTo(monday, 5)),
        },
        range_end: parseDate(addDaysTo(monday, 6)),
      }
    : {}

export default function SyncCalendar({
  currentMonday,
  monday,
  hovered,
  onSelect,
  onHover,
}: {
  currentMonday: string
  monday?: string
  hovered?: string
  onSelect: (monday: string) => void
  onHover: (monday?: string) => void
}) {
  return (
    <Calendar
      // Below md the months stack, so show only the first
      className="bg-transparent max-md:mx-auto max-md:[&_.rdp-month~.rdp-month]:hidden"
      numberOfMonths={2}
      weekStartsOn={1}
      defaultMonth={parseDate(currentMonday)}
      disabled={{ before: parseDate(currentMonday) }}
      onDayClick={(day) => onSelect(mondayOf(day))}
      onDayMouseEnter={(day) => onHover(mondayOf(day))}
      onDayMouseLeave={() => onHover(undefined)}
      modifiers={{
        ...selectedWeek(monday),
        hovered: hovered && hovered >= currentMonday ? weekOf(hovered) : [],
      }}
      modifiersClassNames={{ hovered: 'bg-muted' }}
    />
  )
}

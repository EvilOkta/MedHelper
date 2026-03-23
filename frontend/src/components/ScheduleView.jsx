import dayjs from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import DayView from './DayView'
import WeekView from './WeekView'
import GanttView from './GanttView'

dayjs.extend(isBetween)
dayjs.extend(weekOfYear)

const ScheduleView = ({
  viewMode,
  selectedDate,
  onDateChange,
  scheduleRules,
  medications,
  onEdit,
  onDelete
}) => {
  switch (viewMode) {
    case 'week':
      return (
        <WeekView
          selectedDate={selectedDate}
          onDateChange={onDateChange}
          scheduleRules={scheduleRules}
          medications={medications}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )
    case 'gantt':
      return (
        <GanttView
          selectedDate={selectedDate}
          scheduleRules={scheduleRules}
          medications={medications}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )
    default:
      return (
        <DayView
          selectedDate={selectedDate}
          onDateChange={onDateChange}
          scheduleRules={scheduleRules}
          medications={medications}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )
  }
}

export default ScheduleView

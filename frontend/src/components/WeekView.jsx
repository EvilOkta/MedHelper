import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import './WeekView.css'

dayjs.extend(weekOfYear)

const WeekView = ({ selectedDate, onDateChange, scheduleRules, medications, onEdit, onDelete }) => {
  const [expandedDay, setExpandedDay] = useState(null)
  const currentWeek = dayjs(selectedDate)
  const weekStart = currentWeek.startOf('week').add(1, 'day') // Понедельник
  const weekEnd = weekStart.add(6, 'day') // Воскресенье

  const weekDays = useMemo(() => {
    const days = []
    for (let i = 0; i < 7; i++) {
      days.push(weekStart.clone().add(i, 'day'))
    }
    return days
  }, [weekStart])

  const getDaySchedule = useMemo(() => {
    const scheduleMap = {}
    
    weekDays.forEach(day => {
      const dayKey = day.format('YYYY-MM-DD')
      scheduleMap[dayKey] = scheduleRules
        .filter(rule => {
          if (!rule.isActive) return false
          
          const ruleStart = dayjs(rule.startDate)
          const ruleEnd = rule.endDate ? dayjs(rule.endDate) : null
          const isWithinRange = ruleStart.isBefore(day.endOf('day')) &&
            (!ruleEnd || ruleEnd.isAfter(day.startOf('day')))

          if (!isWithinRange) return false

          switch (rule.frequencyType) {
            case 'once':
              return ruleStart.isSame(day, 'day')
            case 'daily':
              return true
            case 'weekly':
              if (!rule.daysOfWeek || rule.daysOfWeek.length === 0) return true
              const dayIndex = day.day()
              const jsDayIndex = dayIndex === 0 ? 7 : dayIndex
              return rule.daysOfWeek.includes(jsDayIndex)
            case 'custom':
              const daysSinceStart = day.diff(ruleStart, 'day')
              if (daysSinceStart < 0) return false
              const interval = rule.customIntervalDays || 1
              return daysSinceStart % interval === 0
            default:
              return true
          }
        })
        .map(rule => {
          const medication = medications.find(m => m.id === rule.medicationId)
          return {
            ...rule,
            medication,
            scheduledTime: rule.time ? rule.time.substring(0, 5) : '00:00'
          }
        })
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
    })
    
    return scheduleMap
  }, [scheduleRules, medications, weekDays])

  const getDaySummary = (day) => {
    const dayKey = day.format('YYYY-MM-DD')
    const items = getDaySchedule[dayKey] || []
    return {
      total: items.length,
      items
    }
  }

  const getDayStatus = (day) => {
    const { total } = getDaySummary(day)
    if (total === 0) return 'empty'
    if (day.isBefore(dayjs(), 'day')) return 'past'
    return 'current'
  }

  const navigateWeek = (direction) => {
    const newDate = currentWeek.add(direction * 7, 'day')
    onDateChange(newDate.toDate())
  }

  const goToToday = () => {
    onDateChange(dayjs().toDate())
  }

  const weekNumber = currentWeek.week()

  return (
    <div className="week-view">
      <div className="week-header">
        <button onClick={() => navigateWeek(-1)}>←</button>
        <button className="today-btn" onClick={goToToday}>Эта неделя</button>
        <button onClick={() => navigateWeek(1)}>→</button>
        <h3>Неделя {weekNumber} ({weekStart.format('DD.MM')} - {weekEnd.format('DD.MM.YYYY')})</h3>
      </div>

      <div className="week-grid">
        <div className="week-days-header">
          {weekDays.map((day, index) => {
            const isToday = day.isSame(dayjs(), 'day')
            const status = getDayStatus(day)
            const summary = getDaySummary(day)
            const dayKey = day.format('YYYY-MM-DD')
            const isExpanded = expandedDay === dayKey

            return (
              <div
                key={index}
                className={`week-day-column ${isToday ? 'today' : ''} ${status}`}
              >
                <div className="week-day-name">
                  {day.format('ddd')}
                </div>
                <div className={`week-day-number ${isToday ? 'highlight' : ''}`}>
                  {day.format('DD')}
                </div>
                <div className="week-day-summary">
                  {summary.total > 0 ? (
                    <>
                      <span className="medication-count">{summary.total} прием.</span>
                      <button 
                        className="expand-btn"
                        onClick={() => setExpandedDay(isExpanded ? null : dayKey)}
                      >
                        {isExpanded ? 'Скрыть' : 'Показать'}
                      </button>
                    </>
                  ) : (
                    <span className="no-medications">—</span>
                  )}
                </div>
                {isExpanded && summary.items.length > 0 && (
                  <div className="day-medications-list">
                    {summary.items.map((item, idx) => (
                      <div key={idx} className="medication-item">
                        <span className="med-time">{item.scheduledTime}</span>
                        <span className="med-name">{item.medication?.name || 'Неизвестно'}</span>
                        {item.medication?.dosage && (
                          <span className="med-dosage">{item.medication.dosage}</span>
                        )}
                        <div className="med-actions">
                          <button onClick={() => onEdit(item)}>✏️</button>
                          <button onClick={() => onDelete(item.id)}>🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WeekView

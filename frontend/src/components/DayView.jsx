import { useState, useMemo } from 'react'
import dayjs from 'dayjs'
import './DayView.css'

const DayView = ({ selectedDate, onDateChange, scheduleRules, medications, onEdit, onDelete }) => {
  const [selectedDay, setSelectedDay] = useState(dayjs(selectedDate))
  const [completedItems, setCompletedItems] = useState(() => {
    // Загружаем из localStorage при первом рендере
    const saved = localStorage.getItem('medicationCompleted')
    return saved ? JSON.parse(saved) : {}
  })

  // Сохраняем в localStorage при изменении
  useMemo(() => {
    localStorage.setItem('medicationCompleted', JSON.stringify(completedItems))
  }, [completedItems])

  const daySchedule = useMemo(() => {
    const rules = scheduleRules.filter(rule => {
      const ruleStart = dayjs(rule.startDate)
      const ruleEnd = rule.endDate ? dayjs(rule.endDate) : null
      const isWithinRange = ruleStart.isBefore(selectedDay.endOf('day')) &&
        (!ruleEnd || ruleEnd.isAfter(selectedDay.startOf('day')))

      if (!isWithinRange || !rule.isActive) return false

      switch (rule.frequencyType) {
        case 'once':
          return ruleStart.isSame(selectedDay, 'day')
        case 'daily':
          return true
        case 'weekly':
          if (!rule.daysOfWeek || rule.daysOfWeek.length === 0) return true
          const dayIndex = selectedDay.day()
          const jsDayIndex = dayIndex === 0 ? 7 : dayIndex
          return rule.daysOfWeek.includes(jsDayIndex)
        default:
          return true
      }
    })

    return rules.map(rule => {
      const medication = medications.find(m => m.id === rule.medicationId)
      const scheduledAt = dayjs(rule.startDate).hour(rule.time.split(':')[0]).minute(rule.time.split(':')[1])
      const itemKey = rule.id
      
      let status = completedItems[itemKey] ? 'completed' : 'pending'
      const now = dayjs()
      
      if (!completedItems[itemKey] && scheduledAt.isBefore(now, 'minute') && selectedDay.isSame(now, 'day')) {
        status = 'missed'
      }

      return {
        ...rule,
        medication,
        scheduledAt,
        status,
        itemKey
      }
    }).sort((a, b) => a.scheduledAt.diff(b.scheduledAt))
  }, [scheduleRules, medications, selectedDay, completedItems])

  const progress = useMemo(() => {
    const total = daySchedule.length
    const completed = Object.keys(completedItems).length
    return { total, completed }
  }, [daySchedule, completedItems])

  const navigateDay = (direction) => {
    const newDate = selectedDay.add(direction, 'day')
    setSelectedDay(newDate)
    onDateChange(newDate.toDate())
  }

  const goToToday = () => {
    const today = dayjs()
    setSelectedDay(today)
    onDateChange(today.toDate())
  }

  const handleToggleComplete = (itemKey) => {
    setCompletedItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }))
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '🟢'
      case 'missed': return '🔴'
      case 'pending': return '⚪'
      default: return '⚪'
    }
  }

  return (
    <div className="day-view">
      <div className="day-header">
        <button onClick={() => navigateDay(-1)}>←</button>
        <button className="today-btn" onClick={goToToday}>Сегодня</button>
        <button onClick={() => navigateDay(1)}>→</button>
        <h3>{selectedDay.format('DD MMMM YYYY, dddd')}</h3>
      </div>

      <div className="day-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%` }}
          />
        </div>
        <span>Принято {progress.completed} из {progress.total}</span>
      </div>

      <div className="day-schedule">
        {daySchedule.length === 0 ? (
          <p className="empty-state">На этот день нет запланированных приемов</p>
        ) : (
          daySchedule.map((item) => (
            <div 
              key={item.itemKey} 
              className={`schedule-item status-${item.status} ${completedItems[item.itemKey] ? 'completed' : ''}`}
            >
              <div className="schedule-item-time">
                <button
                  className="status-icon-btn"
                  onClick={() => handleToggleComplete(item.itemKey)}
                  title={completedItems[item.itemKey] ? 'Отметить как не принято' : 'Отметить как принято'}
                >
                  {getStatusIcon(item.status)}
                </button>
                <span className="time">{item.scheduledAt.format('HH:mm')}</span>
              </div>
              <div className="schedule-item-info">
                <h4>{item.medication?.name || 'Неизвестный препарат'}</h4>
                {item.medication?.dosage && <p>{item.medication.dosage}</p>}
                <div className="schedule-item-meta">
                  <span className="food-tag">{item.foodRelation}</span>
                </div>
              </div>
              <div className="schedule-item-actions">
                <button onClick={() => onEdit(item)}>✏️</button>
                <button onClick={() => onDelete(item.id)}>🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default DayView

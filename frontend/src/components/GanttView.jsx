import { useState, useMemo, useRef, useEffect } from 'react'
import dayjs from 'dayjs'
import './GanttView.css'

const GanttView = ({ selectedDate, scheduleRules, medications, onEdit, onDelete }) => {
  const [draggedRule, setDraggedRule] = useState(null)
  const ganttRef = useRef(null)
  const headerRef = useRef(null)

  const { startDate, endDate, daysInRange, totalDays } = useMemo(() => {
    const today = dayjs(selectedDate)
    const start = today.startOf('day').subtract(7, 'day')
    const end = today.startOf('day').add(60, 'day')
    const days = []

    for (let d = start.clone(); d.isBefore(end); d = d.add(1, 'day')) {
      days.push(d.clone())
    }

    const total = end.diff(start, 'day')
    
    console.log('Gantt dates:', {
      start: start.format('YYYY-MM-DD'),
      end: end.format('YYYY-MM-DD'),
      daysInRange: days.length,
      totalDays: total,
      diff: end.diff(start, 'day')
    })

    return { 
      startDate: start, 
      endDate: end, 
      daysInRange: days,
      totalDays: total
    }
  }, [selectedDate])

  // Объединяем соседние дни в сегменты
  const mergeAdjacentDays = (days) => {
    if (days.length === 0) return []
    
    const sorted = [...days].sort((a, b) => a.diff(b, 'day'))
    const merged = []
    let currentStart = sorted[0].clone()
    let currentEnd = sorted[0].clone()
    
    for (let i = 1; i < sorted.length; i++) {
      const day = sorted[i].clone()
      if (day.diff(currentEnd, 'day') === 1) {
        // Соседний день - расширяем текущий сегмент
        currentEnd = day
      } else {
        // Пропуск - сохраняем текущий и начинаем новый
        merged.push({ startDate: currentStart.clone(), endDate: currentEnd.clone() })
        currentStart = day
        currentEnd = day
      }
    }
    
    // Добавляем последний сегмент
    merged.push({ startDate: currentStart, endDate: currentEnd })
    
    return merged
  }

  // Генерируем сегменты для каждого правила
  const timelineData = useMemo(() => {
    return scheduleRules
      .filter(rule => rule.isActive)
      .map(rule => {
        const medication = medications.find(m => m.id === rule.medicationId)
        const ruleStart = dayjs(rule.startDate).startOf('day')
        const ruleEnd = rule.endDate ? dayjs(rule.endDate).endOf('day') : null
        const durationDays = rule.durationDays

        let calculatedEnd
        if (ruleEnd) {
          calculatedEnd = ruleEnd
        } else if (durationDays) {
          calculatedEnd = ruleStart.clone().add(durationDays - 1, 'day').endOf('day')
        } else {
          calculatedEnd = ruleStart.clone().add(30, 'day').endOf('day')
        }

        const isVisible = ruleStart.isBefore(endDate) && calculatedEnd.isAfter(startDate)
        if (!isVisible) return null

        // Генерируем сегменты в зависимости от типа повторения
        const segmentDays = []
        
        if (rule.frequencyType === 'weekly' && rule.daysOfWeek && rule.daysOfWeek.length > 0) {
          // "Рваный" график - отдельные сегменты для каждого дня приема
          let currentDate = ruleStart.clone()
          while (currentDate.isBefore(calculatedEnd) && currentDate.isBefore(endDate)) {
            const dayOfWeek = currentDate.day()
            const jsDayIndex = dayOfWeek === 0 ? 7 : dayOfWeek
            
            if (rule.daysOfWeek.includes(jsDayIndex)) {
              if (currentDate.isSame(startDate, 'day') || currentDate.isAfter(startDate, 'day')) {
                segmentDays.push(currentDate.clone())
              }
            }
            currentDate = currentDate.add(1, 'day')
          }
        } else if (rule.frequencyType === 'custom' && rule.customIntakeDays) {
          // Пользовательский интервал: N дней приема + M дней перерыва
          const intakeDays = rule.customIntakeDays
          const breakDays = rule.customBreakDays || 0
          const cycleLength = intakeDays + breakDays
          
          let currentDate = ruleStart.clone()
          while (currentDate.isBefore(calculatedEnd) && currentDate.isBefore(endDate)) {
            // Добавляем дни приема
            for (let i = 0; i < intakeDays; i++) {
              const intakeDate = currentDate.clone().add(i, 'day')
              if (intakeDate.isBefore(calculatedEnd) && intakeDate.isBefore(endDate)) {
                if (intakeDate.isSame(startDate, 'day') || intakeDate.isAfter(startDate, 'day')) {
                  segmentDays.push(intakeDate.clone())
                }
              }
            }
            // Переходим к следующему циклу
            currentDate = currentDate.add(cycleLength, 'day')
          }
        } else {
          // Сплошной график (daily или once) - один сегмент на весь период
          const displayStart = ruleStart.isBefore(startDate) ? startDate : ruleStart
          const displayEnd = calculatedEnd.isAfter(endDate) ? endDate : calculatedEnd
          
          return {
            ...rule,
            medication,
            segments: [{ startDate: displayStart, endDate: displayEnd }],
            originalStart: ruleStart,
            originalEnd: calculatedEnd,
            displayStart: ruleStart,
            displayEnd: calculatedEnd
          }
        }

        // Объединяем соседние дни в сегменты
        const segments = mergeAdjacentDays(segmentDays)

        return {
          ...rule,
          medication,
          segments,
          originalStart: ruleStart,
          originalEnd: calculatedEnd,
          displayStart: ruleStart,
          displayEnd: calculatedEnd
        }
      })
      .filter(rule => rule.segments && rule.segments.length > 0)
  }, [scheduleRules, medications, startDate, endDate, totalDays])

  // Синхронизируем ширину ячеек линейки с контейнером полос
  useEffect(() => {
    if (ganttRef.current) {
      const containerWidth = ganttRef.current.clientWidth
      const dayWidth = containerWidth / totalDays
      document.documentElement.style.setProperty('--day-width', `${dayWidth}px`)
    }
  }, [totalDays, timelineData])

  const getSegmentPosition = (segmentStart, segmentEnd) => {
    const start = startDate.startOf('day')
    const segmentS = segmentStart.startOf('day')
    const segmentE = segmentEnd.endOf('day')
    
    const startOffset = segmentS.diff(start, 'day')
    const duration = segmentE.diff(segmentS, 'day') + 1
    
    return {
      left: `${(startOffset / totalDays) * 100}%`,
      width: `${Math.max((duration / totalDays) * 100, 0.3)}%`
    }
  }

  const handleDragStart = (e, rule) => {
    // Разрешаем перетаскивание только для непрерывных периодов
    if (rule.frequencyType !== 'daily' && rule.frequencyType !== 'once') {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    setDraggedRule(rule)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', rule.id)
  }

  const handleDragEnd = () => {
    setTimeout(() => setDraggedRule(null), 100)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (draggedRule) {
      const rect = e.currentTarget.getBoundingClientRect()
      const containerRect = e.currentTarget.closest('.gantt-bar-container').getBoundingClientRect()
      const x = e.clientX - containerRect.left
      const dayWidth = containerRect.width / totalDays
      const dropDayOffset = Math.floor(x / dayWidth)
      const dropDate = startDate.clone().add(dropDayOffset, 'day')
      
      const newStartDate = dropDate.startOf('day').format('YYYY-MM-DD')
      const duration = draggedRule.originalEnd.diff(draggedRule.originalStart, 'day')
      const newEndDate = dropDate.startOf('day').add(duration, 'day').format('YYYY-MM-DD')
      
      onEdit({
        ...draggedRule,
        startDate: newStartDate,
        endDate: newEndDate
      })
      setDraggedRule(null)
    }
  }

  const handleClick = (rule, e) => {
    if (!draggedRule) {
      onEdit(rule)
    }
  }

  const getFrequencyLabel = (type) => {
    switch (type) {
      case 'daily': return 'Ежедневно'
      case 'weekly': return 'По дням недели'
      case 'custom': return 'Свой интервал'
      case 'once': return 'Один раз'
      default: return type
    }
  }

  return (
    <div className="gantt-view">
      <div className="gantt-header">
        <h4>Диаграмма Ганта - График приема препаратов</h4>
        <p className="gantt-hint">Перетаскивайте полосы для сдвига курса (только непрерывные)</p>
      </div>

      <div className="gantt-container" ref={ganttRef}>
        <div className="gantt-timeline">
          <div className="gantt-date-header" ref={headerRef}>
            {daysInRange.map((day, index) => {
              const isToday = day.isSame(dayjs(), 'day')
              const isWeekend = day.day() === 0 || day.day() === 6
              const isMonthStart = day.date() === 1
              const showDate = isMonthStart || isToday || index % 7 === 0

              return (
                <div
                  key={index}
                  className={`gantt-date-cell ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''} ${!showDate ? 'hidden' : ''}`}
                >
                  {showDate && (
                    <>
                      <span className="date-day">{day.format('DD')}</span>
                      <span className="date-month">{day.format('MMM')}</span>
                    </>
                  )}
                </div>
              )
            })}
          </div>

          <div className="gantt-bars">
            {timelineData.length === 0 ? (
              <p className="empty-state">Нет активных правил приема</p>
            ) : (
              timelineData.map((rule) => (
                <div key={rule.id} className="gantt-row">
                  <div className="gantt-medication-name">
                    {rule.medication?.name || 'Неизвестный препарат'}
                    <span className="frequency-label">{getFrequencyLabel(rule.frequencyType)}</span>
                    <span className="dates-label">
                      {rule.startDate} → {rule.endDate || '∞'}
                    </span>
                  </div>
                  <div className="gantt-bar-container">
                    {rule.segments.map((segment, idx) => {
                      const position = getSegmentPosition(segment.startDate, segment.endDate)
                      
                      return (
                        <div
                          key={idx}
                          className="gantt-bar-segment"
                          style={position}
                          draggable={rule.frequencyType === 'daily' || rule.frequencyType === 'once'}
                          onDragStart={handleDragStart}
                          onDragEnd={handleDragEnd}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                          onClick={(e) => handleClick(rule, e)}
                          title={`${segment.startDate.format('DD.MM.YYYY')} - ${segment.endDate.format('DD.MM.YYYY')}`}
                        >
                          {rule.segments.length === 1 && (
                            <span className="bar-label">
                              {rule.medication?.name}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <div className="gantt-row-actions">
                    <button onClick={(e) => { e.stopPropagation(); onEdit(rule) }}>✏️</button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(rule.id) }}>🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="gantt-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#2196f3' }}></span>
          <span>Курс лечения</span>
        </div>
      </div>
    </div>
  )
}

export default GanttView

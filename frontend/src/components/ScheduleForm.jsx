import { useState, useEffect } from 'react'
import './ScheduleForm.css'

const ScheduleForm = ({ rule, medications, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    medication_id: '',
    time: '',
    time_period: 'any',
    frequency_type: 'daily',
    days_of_week: [],
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    duration_days: '',
    duration_custom: false,
    custom_intake_days: 1, // Дней приема
    custom_break_days: 0,  // Дней перерыва
    food_relation: 'none',
    is_active: true
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (rule) {
      const hasCustomDuration = rule.durationDays && 
        !['7', '14', '30', '60', '90'].includes(rule.durationDays.toString())
      
      setFormData({
        medication_id: rule.medicationId || '',
        time: rule.time ? rule.time.substring(0, 5) : '',
        time_period: 'any',
        frequency_type: rule.frequencyType || 'daily',
        days_of_week: rule.daysOfWeek || [],
        start_date: rule.startDate || new Date().toISOString().split('T')[0],
        end_date: rule.endDate || '',
        duration_days: rule.durationDays?.toString() || '',
        duration_custom: hasCustomDuration,
        custom_intake_days: rule.customIntakeDays || 1,
        custom_break_days: rule.customBreakDays || 0,
        food_relation: rule.foodRelation || 'none',
        is_active: rule.isActive !== false
      })
    }
  }, [rule])

  useEffect(() => {
    console.log('ScheduleForm - medications:', medications)
  }, [medications])

  // Автоматически рассчитываем длительность при изменении дат (если длительность не была явно задана)
  useEffect(() => {
    if (formData.start_date && formData.end_date && !formData.duration_custom) {
      const startDate = new Date(formData.start_date)
      const endDate = new Date(formData.end_date)
      const diffTime = Math.abs(endDate - startDate)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
      // Обновляем только если значение отличается
      if (formData.duration_days !== diffDays.toString()) {
        setFormData(prev => ({ ...prev, duration_days: diffDays.toString() }))
      }
    }
  }, [formData.start_date, formData.end_date])

  // Автоматически рассчитываем дату окончания при изменении длительности или даты начала
  useEffect(() => {
    if (formData.duration_days && formData.start_date && !formData.end_date) {
      const startDate = new Date(formData.start_date)
      const endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + parseInt(formData.duration_days) - 1)
      // Не обновляем state здесь, чтобы не вызывать ре-рендеры, расчет делается при submit
    }
  }, [formData.duration_days, formData.start_date, formData.end_date])

  const validate = () => {
    const newErrors = {}
    if (!formData.medication_id) {
      newErrors.medication_id = 'Выберите препарат'
    }
    if (!formData.time && formData.time_period === 'any') {
      newErrors.time = 'Укажите время приема'
    }
    if (!formData.start_date) {
      newErrors.start_date = 'Укажите дату начала'
    }
    if (formData.frequency_type === 'weekly' && formData.days_of_week.length === 0) {
      newErrors.days_of_week = 'Выберите хотя бы один день'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('ScheduleForm handleSubmit called')
    console.log('Form data:', formData)
    
    // Автоматически рассчитываем дату окончания если указана длительность
    let finalEndDate = formData.end_date
    if (formData.duration_days && !formData.end_date) {
      const startDate = new Date(formData.start_date)
      const endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + parseInt(formData.duration_days) - 1)
      finalEndDate = endDate.toISOString().split('T')[0]
      console.log('Calculated end_date:', finalEndDate)
    }
    
    if (validate()) {
      console.log('Validation passed, calling onSave...')
      onSave({
        ...formData,
        end_date: finalEndDate,
        duration_days: formData.duration_days ? parseInt(formData.duration_days) : null,
        days_of_week: formData.days_of_week.map(d => parseInt(d)),
        custom_intake_days: formData.frequency_type === 'custom' ? parseInt(formData.custom_intake_days) : null,
        custom_break_days: formData.frequency_type === 'custom' ? parseInt(formData.custom_break_days) : null
      })
    } else {
      console.log('Validation failed', errors)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleDaysOfWeekChange = (day) => {
    setFormData(prev => ({
      ...prev,
      days_of_week: prev.days_of_week.includes(day)
        ? prev.days_of_week.filter(d => d !== day)
        : [...prev.days_of_week, day]
    }))
    if (errors.days_of_week) {
      setErrors(prev => ({ ...prev, days_of_week: null }))
    }
  }

  const handleTimePeriodChange = (period) => {
    setFormData(prev => ({ ...prev, time_period: period }))
    if (period !== 'any') {
      const defaultTimes = {
        morning: '09:00',
        afternoon: '15:00',
        evening: '20:00',
        night: '23:00'
      }
      setFormData(prev => ({ ...prev, time: defaultTimes[period] }))
    }
  }

  const handleDurationPresetChange = (value) => {
    if (value === 'custom') {
      setFormData(prev => ({ ...prev, duration_custom: true, duration_days: '' }))
    } else if (value === '') {
      setFormData(prev => ({ ...prev, duration_custom: false, duration_days: '' }))
    } else {
      setFormData(prev => ({ ...prev, duration_custom: false, duration_days: value }))
    }
  }

  const daysOfWeekOptions = [
    { value: 1, label: 'Пн' },
    { value: 2, label: 'Вт' },
    { value: 3, label: 'Ср' },
    { value: 4, label: 'Чт' },
    { value: 5, label: 'Пт' },
    { value: 6, label: 'Сб' },
    { value: 7, label: 'Вс' }
  ]

  const timePeriodOptions = [
    { value: 'any', label: 'Любое', icon: '🕐' },
    { value: 'morning', label: 'Утро', icon: '🌅' },
    { value: 'afternoon', label: 'День', icon: '☀️' },
    { value: 'evening', label: 'Вечер', icon: '🌆' },
    { value: 'night', label: 'Ночь', icon: '🌙' }
  ]

  const foodOptions = [
    { value: 'none', label: 'Не важно' },
    { value: 'before', label: 'До еды' },
    { value: 'after', label: 'После еды' },
    { value: 'during', label: 'Во время еды' }
  ]

  return (
    <form className="schedule-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="medication_id">Препарат *</label>
        <select
          id="medication_id"
          name="medication_id"
          value={formData.medication_id}
          onChange={handleChange}
          className={errors.medication_id ? 'error' : ''}
          disabled={!medications || medications.length === 0}
        >
          <option value="">Выберите препарат</option>
          {medications && medications.length > 0 && medications.filter(m => m.isActive).map(med => (
            <option key={med.id} value={med.id}>
              {med.name} {med.dosage && `(${med.dosage})`}
            </option>
          ))}
        </select>
        {(!medications || medications.length === 0) && (
          <span className="error-message">Сначала добавьте препараты в списке "Препараты"</span>
        )}
        {errors.medication_id && <span className="error-message">{errors.medication_id}</span>}
      </div>

      <div className="form-group">
        <label>Время приема</label>
        <div className="time-period-selector">
          {timePeriodOptions.map(option => (
            <label
              key={option.value}
              className={`time-period-option ${formData.time_period === option.value ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="time_period"
                value={option.value}
                checked={formData.time_period === option.value}
                onChange={() => handleTimePeriodChange(option.value)}
              />
              <span className="period-icon">{option.icon}</span>
              <span className="period-label">{option.label}</span>
            </label>
          ))}
        </div>
        {formData.time_period !== 'any' && (
          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className="time-input"
          />
        )}
        {formData.time_period === 'any' && (
          <input
            type="time"
            id="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className={errors.time ? 'error' : ''}
          />
        )}
        {errors.time && <span className="error-message">{errors.time}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="frequency_type">Тип повторения *</label>
        <select
          id="frequency_type"
          name="frequency_type"
          value={formData.frequency_type}
          onChange={handleChange}
        >
          <option value="daily">Ежедневно</option>
          <option value="weekly">По дням недели</option>
          <option value="custom">Свой интервал (днями)</option>
          <option value="once">Один раз</option>
        </select>
      </div>

      {formData.frequency_type === 'custom' && (
        <div className="custom-interval-group">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="custom_intake_days">Дней приема</label>
              <input
                type="number"
                id="custom_intake_days"
                name="custom_intake_days"
                value={formData.custom_intake_days}
                onChange={handleChange}
                min="1"
                max="365"
                placeholder="1"
              />
            </div>
            <div className="form-group">
              <label htmlFor="custom_break_days">Дней перерыва</label>
              <input
                type="number"
                id="custom_break_days"
                name="custom_break_days"
                value={formData.custom_break_days}
                onChange={handleChange}
                min="0"
                max="365"
                placeholder="0"
              />
            </div>
          </div>
          <span className="form-hint">
            Схема: {formData.custom_intake_days || '?'} дн. приема + {formData.custom_break_days || '0'} дн. перерыв
          </span>
        </div>
      )}

      {formData.frequency_type === 'weekly' && (
        <div className="form-group">
          <label>Дни недели {errors.days_of_week && <span className="error-message">{errors.days_of_week}</span>}</label>
          <div className="days-checkboxes">
            {daysOfWeekOptions.map(day => (
              <label key={day.value} className="day-checkbox">
                <input
                  type="checkbox"
                  checked={formData.days_of_week.includes(day.value)}
                  onChange={() => handleDaysOfWeekChange(day.value)}
                />
                {day.label}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="start_date">Дата начала *</label>
        <input
          type="date"
          id="start_date"
          name="start_date"
          value={formData.start_date}
          onChange={handleChange}
          className={errors.start_date ? 'error' : ''}
        />
        {errors.start_date && <span className="error-message">{errors.start_date}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="end_date">Дата окончания</label>
        <input
          type="date"
          id="end_date"
          name="end_date"
          value={formData.end_date}
          onChange={handleChange}
          placeholder={formData.duration_days ? `Авто: ${(() => {
            const startDate = new Date(formData.start_date)
            const endDate = new Date(startDate)
            endDate.setDate(endDate.getDate() + parseInt(formData.duration_days) - 1)
            return endDate.toLocaleDateString('ru-RU')
          })()}` : ''}
        />
        {formData.duration_days && !formData.end_date && (
          <span className="form-hint">
            Будет рассчитана автоматически: {(() => {
              const startDate = new Date(formData.start_date)
              const endDate = new Date(startDate)
              endDate.setDate(endDate.getDate() + parseInt(formData.duration_days) - 1)
              return endDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
            })()}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="duration_days">Длительность (дней)</label>
        <div className="duration-input-group">
          <select
            id="duration_preset"
            name="duration_preset"
            value={formData.duration_custom ? 'custom' : (formData.duration_days || '')}
            onChange={(e) => handleDurationPresetChange(e.target.value)}
          >
            <option value="">Бессрочно</option>
            <option value="7">7 дней</option>
            <option value="14">14 дней</option>
            <option value="30">30 дней</option>
            <option value="60">60 дней</option>
            <option value="90">90 дней</option>
            <option value="custom">Своё значение...</option>
          </select>
          <input
            type="number"
            id="duration_days"
            name="duration_days"
            value={formData.duration_days}
            onChange={handleChange}
            placeholder="Дней"
            min="1"
            disabled={!formData.duration_custom}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="food_relation">Привязка к еде</label>
        <select
          id="food_relation"
          name="food_relation"
          value={formData.food_relation}
          onChange={handleChange}
        >
          {foodOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className="btn btn-primary">
          {rule ? 'Обновить' : 'Сохранить'}
        </button>
      </div>
    </form>
  )
}

export default ScheduleForm

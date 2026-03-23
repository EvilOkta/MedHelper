import { useState } from 'react'
import { useSchedule } from '../context/ScheduleContext'
import { useMedications } from '../context/MedicationContext'
import ScheduleView from '../components/ScheduleView'
import ScheduleForm from '../components/ScheduleForm'
import Modal from '../components/Modal'
import './Schedule.css'

const Schedule = () => {
  const { scheduleRules, addScheduleRule, updateScheduleRule, deleteScheduleRule } = useSchedule()
  const { medications } = useMedications()
  const [viewMode, setViewMode] = useState('day')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showForm, setShowForm] = useState(false)
  const [editingRule, setEditingRule] = useState(null)

  const handleAddRule = () => {
    setEditingRule(null)
    setShowForm(true)
  }

  const handleEditRule = (rule) => {
    // Преобразуем snake_case в camelCase для формы
    const convertedRule = {
      ...rule,
      medicationId: rule.medicationId || rule.medication_id,
      frequencyType: rule.frequencyType || rule.frequency_type,
      daysOfWeek: rule.daysOfWeek || rule.days_of_week,
      startDate: rule.startDate || rule.start_date,
      endDate: rule.endDate || rule.end_date,
      durationDays: rule.durationDays || rule.duration_days,
      customIntakeDays: rule.customIntakeDays || rule.custom_intake_days,
      customBreakDays: rule.customBreakDays || rule.custom_break_days,
      foodRelation: rule.foodRelation || rule.food_relation,
      isActive: rule.isActive !== undefined ? rule.isActive : rule.is_active
    }
    setEditingRule(convertedRule)
    setShowForm(true)
  }

  const handleSaveRule = async (ruleData) => {
    try {
      if (editingRule) {
        await updateScheduleRule(editingRule.id, ruleData)
      } else {
        await addScheduleRule(ruleData)
      }
      setShowForm(false)
      setEditingRule(null)
    } catch (error) {
      console.error('Ошибка при сохранении правила:', error)
      alert('Не удалось сохранить правило. Проверьте подключение к серверу.')
    }
  }

  const handleDeleteRule = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить это правило?')) {
      await deleteScheduleRule(id)
    }
  }

  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <h2>График приема</h2>
        <div className="schedule-controls">
          <div className="view-toggle">
            <button
              className={viewMode === 'day' ? 'active' : ''}
              onClick={() => setViewMode('day')}
            >
              День
            </button>
            <button
              className={viewMode === 'week' ? 'active' : ''}
              onClick={() => setViewMode('week')}
            >
              Неделя
            </button>
            <button
              className={viewMode === 'gantt' ? 'active' : ''}
              onClick={() => setViewMode('gantt')}
            >
              Гант
            </button>
          </div>
          <button className="btn btn-primary" onClick={handleAddRule}>
            + Добавить правило
          </button>
        </div>
      </div>

      <ScheduleView
        viewMode={viewMode}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        scheduleRules={scheduleRules}
        medications={medications}
        onEdit={handleEditRule}
        onDelete={handleDeleteRule}
      />

      {showForm && (
        <Modal
          title={editingRule ? 'Редактировать правило' : 'Добавить правило'}
          onClose={() => setShowForm(false)}
        >
          <ScheduleForm
            rule={editingRule}
            medications={medications}
            onSave={handleSaveRule}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}
    </div>
  )
}

export default Schedule

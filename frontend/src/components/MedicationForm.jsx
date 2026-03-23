import { useState, useEffect } from 'react'
import './MedicationForm.css'

const MedicationForm = ({ medication, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    comment: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (medication) {
      setFormData({
        name: medication.name,
        dosage: medication.dosage || '',
        comment: medication.comment || ''
      })
    }
  }, [medication])

  const validate = () => {
    const newErrors = {}
    if (!formData.name.trim()) {
      newErrors.name = 'Название препарата обязательно'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onSave(formData)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  return (
    <form className="medication-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="name">Название препарата *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={errors.name ? 'error' : ''}
          placeholder="Например: Амоксицилин"
        />
        {errors.name && <span className="error-message">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="dosage">Дозировка</label>
        <input
          type="number"
          id="dosage"
          name="dosage"
          value={formData.dosage}
          onChange={handleChange}
          placeholder="Например: 500"
          min="0"
          step="any"
        />
      </div>

      <div className="form-group">
        <label htmlFor="comment">Комментарий</label>
        <textarea
          id="comment"
          name="comment"
          value={formData.comment}
          onChange={handleChange}
          placeholder="Например: Принимать курсом 7 дней"
          rows={3}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          {medication ? 'Отмена' : 'Закрыть'}
        </button>
        <button type="submit" className="btn btn-primary">
          {medication ? 'Обновить' : 'Сохранить'}
        </button>
      </div>
    </form>
  )
}

export default MedicationForm

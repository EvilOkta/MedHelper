import { useState } from 'react'
import { useMedications } from '../context/MedicationContext'
import MedicationCard from '../components/MedicationCard'
import MedicationForm from '../components/MedicationForm'
import Modal from '../components/Modal'
import './Medications.css'

const Medications = () => {
  const { medications, addMedication, updateMedication, deleteMedication } = useMedications()
  const [showForm, setShowForm] = useState(false)
  const [editingMedication, setEditingMedication] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  const handleAdd = () => {
    setEditingMedication(null)
    setShowForm(true)
  }

  const handleEdit = (medication) => {
    setEditingMedication(medication)
    setShowForm(true)
  }

  const handleArchive = async (medication) => {
    await updateMedication(medication.id, { is_active: !medication.isActive })
  }

  const handleDeleteClick = (medication) => {
    setDeleteConfirm(medication)
  }

  const handleDeleteConfirm = async () => {
    if (deleteConfirm) {
      await deleteMedication(deleteConfirm.id)
      setDeleteConfirm(null)
    }
  }

  const handleSave = async (medicationData) => {
    try {
      if (editingMedication) {
        await updateMedication(editingMedication.id, medicationData)
      } else {
        await addMedication(medicationData)
      }
      setShowForm(false)
      setEditingMedication(null)
    } catch (error) {
      console.error('Ошибка при сохранении препарата:', error)
      alert('Не удалось сохранить препарат. Проверьте подключение к серверу.')
    }
  }

  const filteredMedications = medications.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (showArchived ? true : m.isActive)
  )

  return (
    <div className="medications-page">
      <div className="medications-header">
        <h2>Мои препараты</h2>
        <div className="header-actions">
          <button
            className={`btn btn-toggle ${showArchived ? 'active' : ''}`}
            onClick={() => setShowArchived(!showArchived)}
          >
            {showArchived ? 'Скрыть архив' : 'Показать архив'}
          </button>
          <button className="btn btn-primary" onClick={handleAdd}>
            + Добавить препарат
          </button>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Поиск по названию..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="medications-list">
        {filteredMedications.length === 0 ? (
          <p className="empty-state">
            {searchTerm ? 'Препараты не найдены' : 'Список препаратов пуст'}
          </p>
        ) : (
          filteredMedications.map(medication => (
            <MedicationCard
              key={medication.id}
              medication={medication}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onArchive={handleArchive}
            />
          ))
        )}
      </div>

      {showForm && (
        <Modal
          title={editingMedication ? 'Редактировать препарат' : 'Добавить препарат'}
          onClose={() => setShowForm(false)}
        >
          <MedicationForm
            medication={editingMedication}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}

      {deleteConfirm && (
        <Modal
          title="Подтверждение удаления"
          onClose={() => setDeleteConfirm(null)}
        >
          <div className="delete-confirm">
            <p>
              Вы уверены, что хотите удалить препарат "{deleteConfirm.name}"?
              Это действие нельзя отменить.
            </p>
            <div className="delete-confirm-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteConfirm(null)}
              >
                Отмена
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDeleteConfirm}
              >
                Удалить
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Medications

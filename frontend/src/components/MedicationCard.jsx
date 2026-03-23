import './MedicationCard.css'

const MedicationCard = ({ medication, onEdit, onDelete, onArchive }) => {
  return (
    <div className="medication-card">
      <div className="medication-card-content">
        <div className="medication-card-header">
          <h3>{medication.name}</h3>
          <span className={`status-badge ${medication.isActive ? 'active' : 'archived'}`}>
            {medication.isActive ? 'Активен' : 'Архив'}
          </span>
        </div>
        {medication.dosage && (
          <p className="medication-dosage">💊 {medication.dosage}</p>
        )}
        {medication.comment && (
          <p className="medication-comment">📝 {medication.comment}</p>
        )}
      </div>
      <div className="medication-card-actions">
        <button
          className="btn-icon btn-edit"
          onClick={() => onEdit(medication)}
          title="Редактировать"
        >
          ✏️
        </button>
        {medication.isActive ? (
          <button
            className="btn-icon btn-archive"
            onClick={() => onArchive(medication)}
            title="В архив"
          >
            📦
          </button>
        ) : (
          <button
            className="btn-icon btn-restore"
            onClick={() => onArchive(medication)}
            title="Восстановить"
          >
            ♻️
          </button>
        )}
        <button
          className="btn-icon btn-delete"
          onClick={() => onDelete(medication)}
          title="Удалить"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}

export default MedicationCard

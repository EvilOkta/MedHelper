import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

const MedicationLog = sequelize.define('MedicationLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  ruleId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'rule_id',
    references: {
      model: 'schedule_rules',
      key: 'id'
    }
  },
  medicationId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'medication_id',
    references: {
      model: 'medications',
      key: 'id'
    }
  },
  scheduledAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'scheduled_at'
  },
  status: {
    type: DataTypes.STRING(50),
    defaultValue: 'pending',
    validate: {
      isIn: [['pending', 'completed', 'skipped', 'missed']]
    }
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'completed_at'
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'medication_logs',
  timestamps: true
})

export default MedicationLog

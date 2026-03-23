import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

const ScheduleRule = sequelize.define('ScheduleRule', {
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
  medicationId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'medication_id',
    references: {
      model: 'medications',
      key: 'id'
    }
  },
  time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  frequencyType: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'frequency_type',
    validate: {
      isIn: [['daily', 'weekly', 'custom', 'once']]
    }
  },
  daysOfWeek: {
    type: DataTypes.ARRAY(DataTypes.INTEGER),
    allowNull: true,
    field: 'days_of_week'
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'start_date'
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'end_date'
  },
  durationDays: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'duration_days'
  },
  foodRelation: {
    type: DataTypes.STRING(50),
    defaultValue: 'none',
    field: 'food_relation',
    validate: {
      isIn: [['before', 'after', 'during', 'none']]
    }
  },
  customIntervalDays: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'custom_interval_days'
  },
  customIntakeDays: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'custom_intake_days'
  },
  customBreakDays: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'custom_break_days'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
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
  tableName: 'schedule_rules',
  timestamps: true
})

export default ScheduleRule

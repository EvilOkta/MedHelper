import User from './User.js'
import Medication from './Medication.js'
import ScheduleRule from './ScheduleRule.js'
import MedicationLog from './MedicationLog.js'
import Notification from './Notification.js'

// User has many Medications
User.hasMany(Medication, { foreignKey: 'userId', as: 'medications' })
Medication.belongsTo(User, { foreignKey: 'userId', as: 'user' })

// User has many ScheduleRules
User.hasMany(ScheduleRule, { foreignKey: 'userId', as: 'scheduleRules' })
ScheduleRule.belongsTo(User, { foreignKey: 'userId', as: 'ruleUser' })

// Medication belongs to User (already defined above)

// ScheduleRule belongs to Medication
ScheduleRule.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' })
Medication.hasMany(ScheduleRule, { foreignKey: 'medicationId', as: 'scheduleRules' })

// User has many MedicationLogs
User.hasMany(MedicationLog, { foreignKey: 'userId', as: 'medicationLogs' })
MedicationLog.belongsTo(User, { foreignKey: 'userId', as: 'logUser' })

// MedicationLog belongs to ScheduleRule
MedicationLog.belongsTo(ScheduleRule, { foreignKey: 'ruleId', as: 'rule' })
ScheduleRule.hasMany(MedicationLog, { foreignKey: 'ruleId', as: 'medicationLogs' })

// MedicationLog belongs to Medication
MedicationLog.belongsTo(Medication, { foreignKey: 'medicationId', as: 'logMedication' })
Medication.hasMany(MedicationLog, { foreignKey: 'medicationId', as: 'medicationLogs' })

// User has many Notifications
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' })
Notification.belongsTo(User, { foreignKey: 'userId', as: 'notificationUser' })

// Notification belongs to MedicationLog
Notification.belongsTo(MedicationLog, { foreignKey: 'logId', as: 'log' })
MedicationLog.hasMany(Notification, { foreignKey: 'logId', as: 'notifications' })

export { User, Medication, ScheduleRule, MedicationLog, Notification }

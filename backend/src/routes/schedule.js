import { Router } from 'express'
import { ScheduleRule, Medication } from '../models/index.js'
import { Op } from 'sequelize'

const router = Router()

// Get all schedule rules
router.get('/', async (req, res) => {
  try {
    const userId = req.userId
    
    const rules = await ScheduleRule.findAll({
      where: { userId },
      include: [{
        model: Medication,
        as: 'medication',
        attributes: ['id', 'name', 'dosage']
      }],
      order: [['createdAt', 'DESC']]
    })
    res.json(rules)
  } catch (error) {
    console.error('Error fetching schedule rules:', error)
    res.status(500).json({ error: 'Failed to fetch schedule rules' })
  }
})

// Get single schedule rule
router.get('/:id', async (req, res) => {
  try {
    const rule = await ScheduleRule.findByPk(req.params.id, {
      include: [{
        model: Medication,
        as: 'medication',
        attributes: ['id', 'name', 'dosage']
      }]
    })
    if (!rule) {
      return res.status(404).json({ error: 'Schedule rule not found' })
    }
    res.json(rule)
  } catch (error) {
    console.error('Error fetching schedule rule:', error)
    res.status(500).json({ error: 'Failed to fetch schedule rule' })
  }
})

// Create schedule rule
router.post('/', async (req, res) => {
  try {
    const {
      medication_id,
      time,
      frequency_type,
      days_of_week,
      start_date,
      end_date,
      duration_days,
      food_relation,
      is_active,
      custom_intake_days,
      custom_break_days
    } = req.body
    
    const userId = req.userId
    
    if (!medication_id || !time || !frequency_type || !start_date) {
      return res.status(400).json({ 
        error: 'medication_id, time, frequency_type, and start_date are required' 
      })
    }
    
    // Validate medication exists
    const medication = await Medication.findByPk(medication_id)
    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' })
    }
    
    const rule = await ScheduleRule.create({
      userId,
      medicationId: medication_id,
      time,
      frequencyType: frequency_type,
      daysOfWeek: days_of_week,
      startDate: start_date,
      endDate: end_date,
      durationDays: duration_days,
      foodRelation: food_relation || 'none',
      isActive: is_active !== false,
      customIntakeDays: custom_intake_days || null,
      customBreakDays: custom_break_days || null
    })
    
    const createdRule = await ScheduleRule.findByPk(rule.id, {
      include: [{
        model: Medication,
        as: 'medication',
        attributes: ['id', 'name', 'dosage']
      }]
    })
    
    res.status(201).json(createdRule)
  } catch (error) {
    console.error('Error creating schedule rule:', error)
    res.status(500).json({ error: 'Failed to create schedule rule' })
  }
})

// Update schedule rule
router.put('/:id', async (req, res) => {
  try {
    console.log('Update rule:', req.params.id, req.body)
    
    const rule = await ScheduleRule.findByPk(req.params.id)
    if (!rule) {
      return res.status(404).json({ error: 'Schedule rule not found' })
    }
    
    const {
      medication_id,
      time,
      frequency_type,
      days_of_week,
      start_date,
      end_date,
      duration_days,
      food_relation,
      is_active,
      custom_intake_days,
      custom_break_days
    } = req.body
    
    // Если переданы start_date и end_date - обновляем их
    if (start_date) {
      rule.startDate = start_date
      console.log('New start_date:', start_date)
    }
    if (end_date !== undefined) {
      rule.endDate = end_date || null
      console.log('New end_date:', end_date)
    }
    
    await rule.update({
      medicationId: medication_id || rule.medicationId,
      time: time || rule.time,
      frequencyType: frequency_type || rule.frequencyType,
      daysOfWeek: days_of_week !== undefined ? days_of_week : rule.daysOfWeek,
      durationDays: duration_days !== undefined ? duration_days : rule.durationDays,
      foodRelation: food_relation !== undefined ? food_relation : rule.foodRelation,
      isActive: is_active !== undefined ? is_active : rule.isActive,
      customIntakeDays: custom_intake_days !== undefined ? custom_intake_days : rule.customIntakeDays,
      customBreakDays: custom_break_days !== undefined ? custom_break_days : rule.customBreakDays
    })
    
    console.log('Updated rule:', rule.toJSON())
    
    const updatedRule = await ScheduleRule.findByPk(rule.id, {
      include: [{
        model: Medication,
        as: 'medication',
        attributes: ['id', 'name', 'dosage']
      }]
    })
    
    res.json(updatedRule)
  } catch (error) {
    console.error('Error updating schedule rule:', error)
    res.status(500).json({ error: 'Failed to update schedule rule' })
  }
})

// Delete schedule rule
router.delete('/:id', async (req, res) => {
  try {
    const rule = await ScheduleRule.findByPk(req.params.id)
    if (!rule) {
      return res.status(404).json({ error: 'Schedule rule not found' })
    }
    
    await rule.destroy()
    res.status(204).send()
  } catch (error) {
    console.error('Error deleting schedule rule:', error)
    res.status(500).json({ error: 'Failed to delete schedule rule' })
  }
})

export default router

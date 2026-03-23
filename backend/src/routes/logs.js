import { Router } from 'express'
import { MedicationLog, Medication, ScheduleRule } from '../models/index.js'
import { Op } from 'sequelize'

const router = Router()

// Get medication logs with date range
router.get('/', async (req, res) => {
  try {
    const userId = req.userId
    const { startDate, endDate } = req.query

    const where = { userId }

    if (startDate || endDate) {
      where.scheduledAt = {}
      if (startDate) where.scheduledAt[Op.gte] = new Date(startDate)
      if (endDate) where.scheduledAt[Op.lte] = new Date(endDate)
    }

    const logs = await MedicationLog.findAll({
      where,
      include: [
        {
          model: Medication,
          as: 'logMedication',
          attributes: ['id', 'name', 'dosage']
        },
        {
          model: ScheduleRule,
          as: 'rule',
          attributes: ['id', 'time', 'frequencyType']
        }
      ],
      order: [['scheduledAt', 'ASC']]
    })

    res.json(logs)
  } catch (error) {
    console.error('Error fetching medication logs:', error)
    res.status(500).json({ error: 'Failed to fetch medication logs' })
  }
})

// Get single log
router.get('/:id', async (req, res) => {
  try {
    const log = await MedicationLog.findByPk(req.params.id, {
      include: [
        {
          model: Medication,
          as: 'logMedication',
          attributes: ['id', 'name', 'dosage']
        },
        {
          model: ScheduleRule,
          as: 'rule',
          attributes: ['id', 'time', 'frequencyType']
        }
      ]
    })

    if (!log) {
      return res.status(404).json({ error: 'Log not found' })
    }

    res.json(log)
  } catch (error) {
    console.error('Error fetching medication log:', error)
    res.status(500).json({ error: 'Failed to fetch medication log' })
  }
})

// Create medication log
router.post('/', async (req, res) => {
  try {
    const {
      rule_id,
      medication_id,
      scheduled_at,
      status,
      note
    } = req.body

    const userId = req.userId

    if (!medication_id || !scheduled_at) {
      return res.status(400).json({
        error: 'medication_id and scheduled_at are required'
      })
    }

    const log = await MedicationLog.create({
      userId,
      ruleId: rule_id,
      medicationId: medication_id,
      scheduledAt: scheduled_at,
      status: status || 'pending',
      note
    })

    const createdLog = await MedicationLog.findByPk(log.id, {
      include: [
        {
          model: Medication,
          as: 'logMedication',
          attributes: ['id', 'name', 'dosage']
        }
      ]
    })

    res.status(201).json(createdLog)
  } catch (error) {
    console.error('Error creating medication log:', error)
    res.status(500).json({ error: 'Failed to create medication log' })
  }
})

// Update medication log (mark as completed/skipped)
router.put('/:id', async (req, res) => {
  try {
    const log = await MedicationLog.findByPk(req.params.id)
    if (!log) {
      return res.status(404).json({ error: 'Log not found' })
    }

    const { status, note, completed_at } = req.body

    await log.update({
      status: status || log.status,
      note: note !== undefined ? note : log.note,
      completedAt: completed_at || (status === 'completed' ? new Date() : log.completedAt)
    })

    const updatedLog = await MedicationLog.findByPk(log.id, {
      include: [
        {
          model: Medication,
          as: 'logMedication',
          attributes: ['id', 'name', 'dosage']
        }
      ]
    })

    res.json(updatedLog)
  } catch (error) {
    console.error('Error updating medication log:', error)
    res.status(500).json({ error: 'Failed to update medication log' })
  }
})

// Delete medication log
router.delete('/:id', async (req, res) => {
  try {
    const log = await MedicationLog.findByPk(req.params.id)
    if (!log) {
      return res.status(404).json({ error: 'Log not found' })
    }
    
    await log.destroy()
    res.status(204).send()
  } catch (error) {
    console.error('Error deleting medication log:', error)
    res.status(500).json({ error: 'Failed to delete medication log' })
  }
})

export default router

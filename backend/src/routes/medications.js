import { Router } from 'express'
import { Medication } from '../models/index.js'

const router = Router()

// Get all medications for a user
router.get('/', async (req, res) => {
  try {
    const userId = req.userId

    const medications = await Medication.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    })
    res.json(medications)
  } catch (error) {
    console.error('Error fetching medications:', error)
    res.status(500).json({ error: 'Failed to fetch medications' })
  }
})

// Get single medication
router.get('/:id', async (req, res) => {
  try {
    const medication = await Medication.findByPk(req.params.id)
    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' })
    }
    res.json(medication)
  } catch (error) {
    console.error('Error fetching medication:', error)
    res.status(500).json({ error: 'Failed to fetch medication' })
  }
})

// Create medication
router.post('/', async (req, res) => {
  try {
    const { name, dosage, comment, is_active } = req.body
    const userId = req.userId

    if (!name) {
      return res.status(400).json({ error: 'Medication name is required' })
    }

    const medication = await Medication.create({
      userId,
      name,
      dosage,
      comment,
      isActive: is_active !== false
    })

    res.status(201).json(medication)
  } catch (error) {
    console.error('Error creating medication:', error)
    res.status(500).json({ error: 'Failed to create medication' })
  }
})

// Update medication
router.put('/:id', async (req, res) => {
  try {
    const { name, dosage, comment, is_active } = req.body

    const medication = await Medication.findByPk(req.params.id)
    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' })
    }

    await medication.update({
      name: name || medication.name,
      dosage: dosage !== undefined ? dosage : medication.dosage,
      comment: comment !== undefined ? comment : medication.comment,
      isActive: is_active !== undefined ? is_active : medication.isActive
    })

    res.json(medication)
  } catch (error) {
    console.error('Error updating medication:', error)
    res.status(500).json({ error: 'Failed to update medication' })
  }
})

// Delete medication
router.delete('/:id', async (req, res) => {
  try {
    const medication = await Medication.findByPk(req.params.id)
    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' })
    }

    await medication.destroy()
    res.status(204).send()
  } catch (error) {
    console.error('Error deleting medication:', error)
    res.status(500).json({ error: 'Failed to delete medication' })
  }
})

export default router

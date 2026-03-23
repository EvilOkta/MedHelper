import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { sequelize } from './config/database.js'
import initDefaultUser from './config/initDefaultUser.js'
import medicationRoutes from './routes/medications.js'
import scheduleRoutes from './routes/schedule.js'
import logRoutes from './routes/logs.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'

app.use(cors())
app.use(express.json())

// Add default user ID to all requests
app.use((req, res, next) => {
  req.userId = DEFAULT_USER_ID
  next()
})

app.use('/api/medications', medicationRoutes)
app.use('/api/schedule-rules', scheduleRoutes)
app.use('/api/medication-logs', logRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Medication Reminder API is running' })
})

const startServer = async () => {
  try {
    await sequelize.authenticate()
    console.log('✅ Database connection established successfully.')
    
    // Sync database and create default user
    await sequelize.sync({ alter: false })
    console.log('✅ Database synchronized.')
    
    await initDefaultUser()
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`📍 API available at http://localhost:${PORT}/api`)
      console.log(`📍 Health check: http://localhost:${PORT}/api/health`)
    })
  } catch (error) {
    console.error('❌ Unable to start server:', error)
    process.exit(1)
  }
}

startServer()

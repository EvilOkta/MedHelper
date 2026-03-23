import { sequelize } from './database.js'
import { User } from '../models/index.js'

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'

const initDefaultUser = async () => {
  try {
    await sequelize.authenticate()
    console.log('✅ Database connected')

    // Check if default user exists
    const existingUser = await User.findByPk(DEFAULT_USER_ID)
    
    if (existingUser) {
      console.log('ℹ️ Default user already exists')
      return DEFAULT_USER_ID
    }

    // Create default user
    await User.create({
      id: DEFAULT_USER_ID,
      email: 'default@localhost',
      passwordHash: 'default-password-hash'
    })

    console.log('✅ Default user created:', DEFAULT_USER_ID)
    return DEFAULT_USER_ID
  } catch (error) {
    console.error('❌ Error initializing default user:', error.message)
    return null
  }
}

export default initDefaultUser

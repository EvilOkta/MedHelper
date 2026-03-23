import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const ScheduleContext = createContext()

export const useSchedule = () => {
  const context = useContext(ScheduleContext)
  if (!context) {
    throw new Error('useSchedule must be used within ScheduleProvider')
  }
  return context
}

export const ScheduleProvider = ({ children }) => {
  const [scheduleRules, setScheduleRules] = useState([])
  const [medicationLogs, setMedicationLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchScheduleRules = async () => {
    setLoading(true)
    try {
      const response = await api.get('/schedule-rules')
      setScheduleRules(response.data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addScheduleRule = async (rule) => {
    try {
      const response = await api.post('/schedule-rules', rule)
      setScheduleRules([...scheduleRules, response.data])
      return response.data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const updateScheduleRule = async (id, rule) => {
    try {
      const response = await api.put(`/schedule-rules/${id}`, rule)
      setScheduleRules(scheduleRules.map(r => r.id === id ? response.data : r))
      return response.data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const deleteScheduleRule = async (id) => {
    try {
      await api.delete(`/schedule-rules/${id}`)
      setScheduleRules(scheduleRules.filter(r => r.id !== id))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const fetchMedicationLogs = async (startDate, endDate) => {
    setLoading(true)
    try {
      const response = await api.get('/medication-logs', {
        params: { startDate, endDate }
      })
      setMedicationLogs(response.data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const updateMedicationLog = async (id, log) => {
    try {
      const response = await api.put(`/medication-logs/${id}`, log)
      setMedicationLogs(medicationLogs.map(l => l.id === id ? response.data : l))
      return response.data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchScheduleRules()
  }, [])

  return (
    <ScheduleContext.Provider value={{
      scheduleRules,
      medicationLogs,
      loading,
      error,
      fetchScheduleRules,
      addScheduleRule,
      updateScheduleRule,
      deleteScheduleRule,
      fetchMedicationLogs,
      updateMedicationLog
    }}>
      {children}
    </ScheduleContext.Provider>
  )
}

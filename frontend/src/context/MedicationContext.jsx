import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const MedicationContext = createContext()

export const useMedications = () => {
  const context = useContext(MedicationContext)
  if (!context) {
    throw new Error('useMedications must be used within MedicationProvider')
  }
  return context
}

export const MedicationProvider = ({ children }) => {
  const [medications, setMedications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchMedications = async () => {
    setLoading(true)
    try {
      const response = await api.get('/medications')
      setMedications(response.data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addMedication = async (medication) => {
    try {
      const response = await api.post('/medications', medication)
      setMedications([...medications, response.data])
      return response.data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const updateMedication = async (id, medication) => {
    try {
      const response = await api.put(`/medications/${id}`, medication)
      setMedications(medications.map(m => m.id === id ? response.data : m))
      return response.data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const deleteMedication = async (id) => {
    try {
      await api.delete(`/medications/${id}`)
      setMedications(medications.filter(m => m.id !== id))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchMedications()
  }, [])

  return (
    <MedicationContext.Provider value={{
      medications,
      loading,
      error,
      fetchMedications,
      addMedication,
      updateMedication,
      deleteMedication
    }}>
      {children}
    </MedicationContext.Provider>
  )
}

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { MedicationProvider } from './context/MedicationContext'
import { ScheduleProvider } from './context/ScheduleContext'
import Layout from './components/Layout'
import Medications from './pages/Medications'
import Schedule from './pages/Schedule'
import './App.css'

function App() {
  return (
    <MedicationProvider>
      <ScheduleProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Medications />} />
              <Route path="schedule" element={<Schedule />} />
            </Route>
          </Routes>
        </Router>
      </ScheduleProvider>
    </MedicationProvider>
  )
}

export default App

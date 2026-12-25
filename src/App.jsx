import React, { useState, useEffect } from 'react'
import Nav from './components/Nav.jsx'
import { ModelNotesModal } from './components/ScienceUI.jsx'
import { DEFAULT_ENV } from './model/plantModel.js'
import Landing from './worlds/Landing.jsx'
import Underground from './worlds/Underground.jsx'
import WaterHighway from './worlds/WaterHighway.jsx'
import SolarFactory from './worlds/SolarFactory.jsx'
import InvisibleDoors from './worlds/InvisibleDoors.jsx'
import LivingLab from './worlds/LivingLab.jsx'
import TimeMachine from './worlds/TimeMachine.jsx'

const STORE_KEY = 'rooted-progress-v1'

export default function App() {
  const [world, setWorld] = useState('discover')
  const [entered, setEntered] = useState(false)
  const [env, setEnv] = useState(DEFAULT_ENV)
  const [visited, setVisited] = useState([])
  const [solved, setSolved] = useState([])
  const [notesOpen, setNotesOpen] = useState(false)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
      if (Array.isArray(s.visited)) setVisited(s.visited)
      if (Array.isArray(s.solved)) setSolved(s.solved)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ visited, solved })) } catch { /* ignore */ }
  }, [visited, solved])

  const navigate = (id) => {
    if (id === world) return
    setFading(true)
    setTimeout(() => {
      setWorld(id)
      setEntered(true)
      setVisited((v) => v.includes(id) ? v : [...v, id])
      window.scrollTo({ top: 0, behavior: 'instant' })
      setFading(false)
    }, 240)
  }

  const onSolve = (id) => setSolved((s) => s.includes(id) ? s : [...s, id])

  const shared = { env, setEnv, solved, onSolve }

  return (
    <div className="rooted-app">
      {entered && (
        <Nav world={world} visited={visited} onNavigate={navigate} onOpenNotes={() => setNotesOpen(true)} />
      )}
      <main className={`rooted-main ${fading ? 'fading' : ''}`}>
        {world === 'discover' && <Landing onEnter={() => navigate('underground')} onNavigate={navigate} />}
        {world === 'underground' && <Underground {...shared} />}
        {world === 'water' && <WaterHighway {...shared} />}
        {world === 'solar' && <SolarFactory {...shared} />}
        {world === 'stomata' && <InvisibleDoors {...shared} />}
        {world === 'lab' && <LivingLab {...shared} />}
        {world === 'time' && <TimeMachine {...shared} />}
      </main>
      <ModelNotesModal open={notesOpen} onClose={() => setNotesOpen(false)} />
    </div>
  )
}

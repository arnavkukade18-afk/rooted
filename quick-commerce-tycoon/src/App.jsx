import React from 'react'
import { useGame } from './store.jsx'
import Intro from './screens/Intro.jsx'
import Game from './screens/Game.jsx'
import Report from './screens/Report.jsx'

export default function App() {
  const { state } = useGame()
  if (state.screen === 'report') return <Report />
  if (state.screen === 'game') return <Game />
  return <Intro />
}

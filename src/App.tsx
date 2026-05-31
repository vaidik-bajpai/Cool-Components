import { useState } from 'react'
import './App.css'
import SectionScanLine from './components/SectionScanLine'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <SectionScanLine />
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App

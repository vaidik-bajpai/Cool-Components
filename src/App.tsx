import './App.css'
import SectionScanLine from './components/SectionScanLine'

function App() {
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

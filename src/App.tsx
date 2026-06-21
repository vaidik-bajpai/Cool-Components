import './App.css'
import MineSweeper from './components/MineSweeper'

function App() {
  return (
    <>
      <div className='w-screen h-screen bg-white'>
        <MineSweeper />
        <MineSweeper />
      </div>
    </>
  )
}

export default App

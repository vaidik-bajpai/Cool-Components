import './App.css'
import TronGrid from './components/TronGrid'
import MatrixRain from './components/MatrixRain'

function App() {
  return (
    <>
      <div className='w-screen h-screen bg-white'>
        {/* <div className='fixed inset-0'>
          <MatrixRain />
        </div> */}
        <div className='fixed inset-0'>
          <TronGrid />
        </div>
      </div>
    </>
  )
}

export default App

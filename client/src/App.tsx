import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Register from './components/Register'
import RegisteredUsers from './components/RegisteredUsers'
function App() {
  const [showRegister, setShowRegister] = useState(false)
  const [showRegisteredUsers, setShowRegisteredUsers] = useState(false)
  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setShowRegister(true)}
        >
          {showRegister ? <Register /> : 'Register User'}
        </button>
        <button
          type="button"
          className="counter"
          onClick={() => setShowRegisteredUsers(true)}
        >
          {showRegisteredUsers ? <RegisteredUsers /> : 'See Registered Users'}
        </button>
      </section>

      <div className="ticks"></div>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App

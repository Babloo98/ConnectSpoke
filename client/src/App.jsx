import { Routes, Route } from 'react-router-dom'
import { ChatProvider } from './context/ChatContext'
import Landing from './pages/Landing'
import Wait from './pages/Wait'
import Chat from './pages/Chat'

function App() {
  return (
    <ChatProvider>
      <div className="min-h-screen bg-noir">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/wait" element={<Wait />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </div>
    </ChatProvider>
  )
}

export default App
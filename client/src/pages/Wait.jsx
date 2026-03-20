import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useChat } from '../context/ChatContext'

export default function Wait() {
  const navigate = useNavigate()
  const location = useLocation()
  const { socket, roomId, partnerId, chatType } = useChat()
  const [seconds, setSeconds] = useState(0)
  const type = location.state?.type || 'text'

  useEffect(() => {
    if (roomId && partnerId) {
      navigate('/chat', { state: { type: chatType } })
    }
  }, [roomId, partnerId, navigate, chatType])

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(s => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleCancel = () => {
    if (socket) {
      socket.emit('leave-queue')
    }
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-noir flex flex-col items-center justify-center p-4">
      <div className="text-center">
        {/* Animated spinner */}
        <div className="relative w-32 h-32 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-cyan-glow/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-glow animate-spin"></div>
          <div className="absolute inset-4 rounded-full border-4 border-transparent border-t-pink-glow animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center">
              <svg className="w-6 h-6 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <h1 className="font-heading text-3xl font-bold mb-4">Finding a stranger...</h1>
        <p className="text-muted mb-2">
          {type === 'video' ? 'Video' : 'Text'} chat • Waiting for partner
        </p>
        <p className="text-muted/60 text-sm mb-8">
          Time waiting: {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}
        </p>

        <button
          onClick={handleCancel}
          className="px-8 py-3 bg-surface border border-border rounded-xl text-white font-medium transition-all hover:border-pink-glow/50 hover:text-pink-glow"
        >
          Cancel
        </button>
      </div>

      {/* Tips */}
      <div className="mt-12 max-w-md">
        <div className="bg-surface/50 backdrop-blur border border-border rounded-xl p-4 text-left">
          <h3 className="font-heading text-sm font-semibold mb-2 text-cyan-glow">💡 Tips for great conversations</h3>
          <ul className="text-muted text-sm space-y-1">
            <li>• Be friendly and respectful</li>
            <li>• Start with a simple hello</li>
            <li>• Ask open-ended questions</li>
            <li>• Share interesting stories</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
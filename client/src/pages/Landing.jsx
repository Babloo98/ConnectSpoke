import { useNavigate } from 'react-router-dom'
import { useChat } from '../context/ChatContext'

function LandingContent() {
  const navigate = useNavigate()
  const { socket } = useChat()

  const joinQueue = (type) => {
    if (!socket) return
    socket.emit('join-queue', { type })
    navigate('/wait', { state: { type } })
  }

  return (
    <div className="min-h-screen animated-gradient flex flex-col">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-glow to-pink-glow flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <span className="font-heading text-xl font-bold text-white">StrangerChat</span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-3xl">
          <h1 className="font-heading text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Talk to Strangers.
            <br />
            <span className="gradient-text">Anonymously. Freely.</span>
          </h1>
          
          <p className="text-muted text-lg md:text-xl mb-12 max-w-2xl mx-auto">
            Connect with random people from around the world. 
            Text or video chat — your choice. No profiles, no records, just conversation.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => joinQueue('text')}
              className="group px-8 py-4 bg-surface border border-cyan-glow/30 rounded-2xl text-white font-semibold text-lg transition-all hover:border-cyan-glow glow-cyan hover:scale-105"
            >
              <span className="flex items-center justify-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Start Text Chat
              </span>
            </button>
            
            <button 
              onClick={() => joinQueue('video')}
              className="group px-8 py-4 bg-surface border border-pink-glow/30 rounded-2xl text-white font-semibold text-lg transition-all hover:border-pink-glow glow-pink hover:scale-105"
            >
              <span className="flex items-center justify-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Start Video Chat
              </span>
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-surface/50 backdrop-blur border border-border rounded-2xl p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-cyan-glow/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-cyan-glow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="font-heading text-lg font-semibold mb-2">100% Anonymous</h3>
            <p className="text-muted text-sm">No accounts, no profiles. Just pure conversation with complete privacy.</p>
          </div>

          <div className="bg-surface/50 backdrop-blur border border-border rounded-2xl p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-pink-glow/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-pink-glow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-heading text-lg font-semibold mb-2">Instant Connect</h3>
            <p className="text-muted text-sm">Find a stranger in seconds. Our smart matching connects you fast.</p>
          </div>

          <div className="bg-surface/50 backdrop-blur border border-border rounded-2xl p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-success/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-heading text-lg font-semibold mb-2">Text & Video</h3>
            <p className="text-muted text-sm">Choose how you want to chat. Text for comfort, video for connection.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-muted text-sm">
        <p>© 2026 StrangerChat. Connect with the world.</p>
      </footer>
    </div>
  )
}

export default function Landing() {
  return <LandingContent />
}
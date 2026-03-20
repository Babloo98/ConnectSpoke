import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useChat } from '../context/ChatContext'

export default function Chat() {
  const navigate = useNavigate()
  const location = useLocation()
  const { 
    socket, roomId, partnerId, chatType, messages, 
    isPartnerTyping, dispatch, localStream, remoteStream
  } = useChat()
  
  const [message, setMessage] = useState('')
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isConnecting, setIsConnecting] = useState(true)
  
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const peerConnectionRef = useRef(null)

  const type = location.state?.type || chatType || 'text'

  // ICE servers for STUN (using Google's public servers)
  const iceServers = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  }

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Setup local stream and WebRTC
  useEffect(() => {
    if (!socket || type !== 'video') return

    const setup = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        })
        dispatch({ type: 'SET_LOCAL_STREAM', payload: stream })
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }
        setIsConnecting(false)
      } catch (err) {
        console.error('Error accessing media devices:', err)
        setIsConnecting(false)
      }
    }

    setup()

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [socket, type])

  // Create peer connection when we have a partner
  useEffect(() => {
    if (!socket || !roomId || !partnerId || type !== 'video' || !localStream) return
    
    // Clean up existing connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
    }

    const pc = new RTCPeerConnection(iceServers)
    peerConnectionRef.current = pc

    // Add local tracks to connection
    localStream.getTracks().forEach(track => {
      pc.addTrack(track, localStream)
    })

    // Handle incoming tracks
    pc.ontrack = (event) => {
      dispatch({ type: 'SET_REMOTE_STREAM', payload: event.streams[0] })
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0]
      }
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('webrtc-signal', { 
          roomId, 
          targetId: partnerId, 
          signal: { type: 'candidate', candidate: event.candidate }
        })
      }
    }

    // Create and send offer
    pc.createOffer().then(offer => {
      pc.setLocalDescription(offer)
      socket.emit('webrtc-signal', { 
        roomId, 
        targetId: partnerId, 
        signal: { type: 'offer', sdp: offer }
      })
    })

    return () => {
      pc.close()
    }
  }, [socket, roomId, partnerId, type, localStream])

  // Listen for WebRTC signals from server
  useEffect(() => {
    if (!socket || type !== 'video') return

    const handleSignal = async ({ signal, sender }) => {
      if (sender !== partnerId || !peerConnectionRef.current) return

      try {
        const pc = peerConnectionRef.current

        if (signal.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp))
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          
          socket.emit('webrtc-signal', { 
            roomId, 
            targetId: partnerId, 
            signal: { type: 'answer', sdp: answer }
          })
        } else if (signal.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp))
        } else if (signal.type === 'candidate') {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate))
        }
      } catch (err) {
        console.error('Error handling signal:', err)
      }
    }

    socket.on('webrtc-signal', handleSignal)
    return () => socket.off('webrtc-signal', handleSignal)
  }, [socket, partnerId, roomId, type])

  // Remote stream update
  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!message.trim() || !socket || !roomId) return

    socket.emit('chat-message', { roomId, message })
    dispatch({ type: 'ADD_MESSAGE', payload: { message, sender: socket.id, isOwn: true } })
    setMessage('')
  }

  const handleTyping = (value) => {
    setMessage(value)
    
    if (socket && roomId) {
      socket.emit('typing', { roomId, isTyping: true })
      
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', { roomId, isTyping: false })
      }, 1000)
    }
  }

  const endChat = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
      peerConnectionRef.current = null
    }
    if (socket && roomId) {
      socket.emit('end-chat', { roomId })
    }
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop())
    }
    dispatch({ type: 'RESET' })
    navigate('/')
  }

  const findNextStranger = () => {
    // Clean up current connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
      peerConnectionRef.current = null
    }
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop())
    }
    
    // Reset state but keep socket
    dispatch({ type: 'RESET' })
    
    // Rejoin queue
    if (socket) {
      socket.emit('join-queue', { type })
      navigate('/wait', { state: { type } })
    }
  }

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoEnabled
      })
      setIsVideoEnabled(!isVideoEnabled)
    }
  }

  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !isAudioEnabled
      })
      setIsAudioEnabled(!isAudioEnabled)
    }
  }

  if (!roomId) {
    navigate('/')
    return null
  }

  return (
    <div className="h-screen bg-noir flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-border px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-glow to-pink-glow flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <span className="font-heading font-semibold">StrangerChat</span>
          <span className="text-xs bg-success/20 text-success px-2 py-1 rounded-full">Connected</span>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={findNextStranger}
            className="px-4 py-2 bg-cyan-glow/20 border border-cyan-glow/50 rounded-lg text-cyan-glow text-sm font-medium hover:bg-cyan-glow/30 transition-colors"
          >
            Next Stranger
          </button>
          <button
            onClick={endChat}
            className="px-4 py-2 bg-pink-glow/20 border border-pink-glow/50 rounded-lg text-pink-glow text-sm font-medium hover:bg-pink-glow/30 transition-colors"
          >
            End Chat
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video area */}
        {type === 'video' && (
          <div className="flex-1 relative bg-surface p-4">
            {/* Remote video */}
            <div className="video-container w-full h-full flex items-center justify-center bg-noir rounded-2xl overflow-hidden">
              {isConnecting ? (
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-transparent border-t-cyan-glow animate-spin"></div>
                  <p className="text-muted">Connecting to stranger...</p>
                </div>
              ) : remoteStream ? (
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface flex items-center justify-center">
                    <svg className="w-12 h-12 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-muted">Waiting for stranger to join video...</p>
                </div>
              )}
            </div>

            {/* Local video */}
            <div className="local-video">
              <video 
                ref={localVideoRef} 
                autoPlay 
                muted 
                playsInline 
                className={`w-full h-full object-cover ${!isVideoEnabled ? 'bg-surface' : ''}`}
              />
              {!isVideoEnabled && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface">
                  <svg className="w-8 h-8 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Video controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
              <button
                onClick={toggleAudio}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  isAudioEnabled 
                    ? 'bg-surface border border-border hover:bg-white/10' 
                    : 'bg-red-500/80 hover:bg-red-500'
                }`}
              >
                {isAudioEnabled ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                )}
              </button>
              
              <button
                onClick={toggleVideo}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  isVideoEnabled 
                    ? 'bg-surface border border-border hover:bg-white/10' 
                    : 'bg-red-500/80 hover:bg-red-500'
                }`}
              >
                {isVideoEnabled ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                  </svg>
                )}
              </button>
              
              <button
                onClick={endChat}
                className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Chat area */}
        <div className={`${type === 'video' ? 'w-80' : 'w-full'} bg-surface border-l border-border flex flex-col`}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted text-sm">Say hello! 👋</p>
                <p className="text-muted/60 text-xs mt-2">Start a conversation with your stranger</p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                    msg.isOwn 
                      ? 'message-sent text-white rounded-br-md' 
                      : 'message-received text-white rounded-bl-md'
                  }`}>
                    <p className="text-sm">{msg.message}</p>
                  </div>
                </div>
              ))
            )}
            
            {/* Typing indicator */}
            {isPartnerTyping && (
              <div className="flex justify-start">
                <div className="message-received px-4 py-3 rounded-2xl rounded-bl-md">
                  <div className="flex gap-1">
                    <span className="typing-dot w-2 h-2 rounded-full bg-muted"></span>
                    <span className="typing-dot w-2 h-2 rounded-full bg-muted"></span>
                    <span className="typing-dot w-2 h-2 rounded-full bg-muted"></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 border-t border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => handleTyping(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-noir border border-border rounded-xl px-4 py-3 text-white text-sm focus:border-cyan-glow/50 focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                className="px-4 py-3 bg-cyan-glow rounded-xl text-noir font-semibold hover:bg-cyan-glow/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
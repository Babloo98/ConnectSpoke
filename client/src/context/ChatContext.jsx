import { createContext, useContext, useReducer, useEffect } from 'react'
import { io } from 'socket.io-client'

const ChatContext = createContext()

const initialState = {
  socket: null,
  isConnected: false,
  isInQueue: false,
  chatType: null, // 'text' or 'video'
  roomId: null,
  partnerId: null,
  messages: [],
  isPartnerTyping: false,
  isVideoConnected: false,
  localStream: null,
  remoteStream: null,
}

function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_SOCKET':
      return { ...state, socket: action.payload, isConnected: true }
    case 'SET_QUEUE_STATUS':
      return { ...state, isInQueue: action.payload.inQueue, chatType: action.payload.type }
    case 'MATCH_FOUND':
      return { 
        ...state, 
        isInQueue: false, 
        roomId: action.payload.roomId,
        partnerId: action.payload.partnerId,
        chatType: action.payload.type
      }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'SET_TYPING':
      return { ...state, isPartnerTyping: action.payload }
    case 'SET_VIDEO_CONNECTED':
      return { ...state, isVideoConnected: action.payload }
    case 'SET_LOCAL_STREAM':
      return { ...state, localStream: action.payload }
    case 'SET_REMOTE_STREAM':
      return { ...state, remoteStream: action.payload }
    case 'CHAT_ENDED':
      return { ...initialState, socket: state.socket, isConnected: true }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)

  // Initialize socket connection
  useEffect(() => {
    const socket = io('https://connectspoke-production.up.railway.app', {
      transports: ['websocket', 'polling'],
      secure: true
    })

    socket.on('connect', () => {
      console.log('Connected to server')
      dispatch({ type: 'SET_SOCKET', payload: socket })
    })

    socket.on('match-found', ({ roomId, partnerId, type }) => {
      dispatch({ type: 'MATCH_FOUND', payload: { roomId, partnerId, type } })
    })

    socket.on('chat-message', ({ message, sender }) => {
      dispatch({ type: 'ADD_MESSAGE', payload: { message, sender, isOwn: false } })
    })

    socket.on('typing', ({ isTyping }) => {
      dispatch({ type: 'SET_TYPING', payload: isTyping })
    })

    socket.on('chat-ended', () => {
      dispatch({ type: 'CHAT_ENDED' })
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const value = {
    ...state,
    dispatch,
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
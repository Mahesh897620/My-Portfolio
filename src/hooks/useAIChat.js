import { useCallback, useReducer, useRef } from 'react'
import axios from 'axios'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const CLAUDE_URL   = '/api/anthropic/v1/messages'
const CLAUDE_MODEL = 'claude-3-5-haiku-20241022'
const ANTHROPIC_VERSION = '2023-06-01'

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------
const initialState = {
  messages:  [],   // Array<{ id, role: 'user'|'assistant', content, timestamp }>
  isLoading: false,
  error:     null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SEND_START':
      return {
        ...state,
        isLoading: true,
        error:     null,
        messages:  [
          ...state.messages,
          {
            id:        action.id,
            role:      'user',
            content:   action.content,
            timestamp: action.timestamp,
          },
        ],
      }

    case 'SEND_SUCCESS':
      return {
        ...state,
        isLoading: false,
        messages:  [
          ...state.messages,
          {
            id:        action.id,
            role:      'assistant',
            content:   action.content,
            timestamp: action.timestamp,
          },
        ],
      }

    case 'SEND_ERROR':
      return {
        ...state,
        isLoading: false,
        error:     action.error,
      }

    case 'CLEAR':
      return initialState

    case 'DISMISS_ERROR':
      return { ...state, error: null }

    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Unique ID for each message bubble */
function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/**
 * Convert our flat messages array into the Claude `messages` format.
 * Claude expects 'user' and 'assistant' roles (no 'model' alias needed).
 */
function toClaudeMessages(messages) {
  return messages.map(({ role, content }) => ({
    role:    role === 'assistant' ? 'assistant' : 'user',
    content,
  }))
}

/**
 * Extract the reply text from a Claude REST response.
 * Throws if the response shape is unexpected.
 */
function extractReply(data) {
  const text = data?.content?.[0]?.text
  if (typeof text !== 'string') {
    throw new Error('Unexpected response format from Claude API.')
  }
  return text.trim()
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * useAIChat — manages a multi-turn conversation with Claude (Anthropic).
 *
 * @param {object}  [options]
 * @param {string}  [options.systemPrompt]    - Optional system context for Claude.
 * @param {number}  [options.temperature=0.9] - Claude temperature (0 – 1).
 * @param {number}  [options.maxTokens=2048]  - Max output tokens per response.
 *
 * @returns {{
 *   messages:      Array<{id: string, role: 'user'|'assistant', content: string, timestamp: Date}>,
 *   isLoading:     boolean,
 *   error:         string|null,
 *   sendMessage:   (text: string) => Promise<void>,
 *   clearMessages: () => void,
 *   dismissError:  () => void,
 * }}
 */
export default function useAIChat({
  systemPrompt = '',
  temperature  = 0.9,
  maxTokens    = 2048,
} = {}) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Keep a ref to the latest messages so sendMessage's closure is always fresh
  const messagesRef = useRef(state.messages)
  messagesRef.current = state.messages

  // ---------------------------------------------------------------------------
  // sendMessage
  // ---------------------------------------------------------------------------
  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text?.trim()
      if (!trimmed) return

      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
        dispatch({
          type:  'SEND_ERROR',
          error: 'Anthropic API key is missing. Add VITE_ANTHROPIC_API_KEY to your .env file.',
        })
        return
      }

      // Optimistically add the user message
      const userMsgId = uid()
      dispatch({
        type:      'SEND_START',
        id:        userMsgId,
        content:   trimmed,
        timestamp: new Date(),
      })

      try {
        // Build the conversation history for Claude.
        // System prompt goes as top-level `system` field, not in messages.
        const history = toClaudeMessages(messagesRef.current)

        const messages = systemPrompt && messagesRef.current.length === 1
          ? [...history]
          : [...history, { role: 'user', content: trimmed }]

        const { data } = await axios.post(
          CLAUDE_URL,
          {
            model:       CLAUDE_MODEL,
            max_tokens:  maxTokens,
            temperature,
            ...(systemPrompt ? { system: systemPrompt } : {}),
            messages,
          },
          {
            headers: {
              'Content-Type':    'application/json',
              'x-api-key':       apiKey,
              'anthropic-version': ANTHROPIC_VERSION,
            },
            timeout: 30_000,
          },
        )

        const reply = extractReply(data)

        dispatch({
          type:      'SEND_SUCCESS',
          id:        uid(),
          content:   reply,
          timestamp: new Date(),
        })
      } catch (err) {
        let message = 'Something went wrong. Please try again.'

        if (axios.isAxiosError(err)) {
          if (err.code === 'ECONNABORTED') {
            message = 'Request timed out. Check your connection and try again.'
          } else if (err.response) {
            const status = err.response.status
            const apiMsg = err.response.data?.error?.message

            if (status === 400) message = `Bad request: ${apiMsg ?? 'invalid input'}.`
            else if (status === 401 || status === 403) message = 'Invalid or unauthorised API key.'
            else if (status === 429) message = 'Rate limit reached. Please wait a moment and try again.'
            else if (status >= 500) message = 'Claude API service error. Try again shortly.'
            else if (apiMsg) message = apiMsg
          } else if (err.request) {
            message = 'No response from Claude API. Check your internet connection.'
          }
        } else if (err instanceof Error) {
          message = err.message
        }

        dispatch({ type: 'SEND_ERROR', error: message })
      }
    },
    [systemPrompt, temperature, maxTokens],
  )

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  const clearMessages = useCallback(() => dispatch({ type: 'CLEAR' }), [])
  const dismissError  = useCallback(() => dispatch({ type: 'DISMISS_ERROR' }), [])

  // ---------------------------------------------------------------------------
  // Return
  // ---------------------------------------------------------------------------
  return {
    messages:      state.messages,
    isLoading:     state.isLoading,
    error:         state.error,
    sendMessage,
    clearMessages,
    dismissError,
  }
}

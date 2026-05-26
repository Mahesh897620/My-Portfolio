import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/cyberpunk.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: '#0f172a', color: '#f1f5f9',
          fontFamily: 'monospace', padding: '2rem', textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#f87171' }}>Something went wrong</h1>
          <pre style={{
            background: '#1e293b', padding: '1rem', borderRadius: '0.5rem',
            maxWidth: '600px', overflow: 'auto', fontSize: '0.8rem',
            color: '#fca5a5', textAlign: 'left', whiteSpace: 'pre-wrap'
          }}>
            {this.state.error?.message}
            {'\n\n'}
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              marginTop: '1.5rem', padding: '0.75rem 2rem',
              background: '#3b82f6', color: 'white', border: 'none',
              borderRadius: '0.5rem', cursor: 'pointer', fontSize: '1rem'
            }}
          >
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
)

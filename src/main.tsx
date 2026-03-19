import { createRoot } from 'react-dom/client'
import './index.css'
import AppRoot from './app/AppRoot'

// StrictMode is temporarily disabled to avoid third-party findDOMNode warnings from Ant Design.
// Re-enable it after the upstream warning is resolved.
const rootElement = document.getElementById('root')
if (rootElement) {
  createRoot(rootElement).render(<AppRoot />)
} else {
  throw new Error('Root element not found')
}

import { AuthProvider } from './auth/AuthContext.jsx'
import { AppProvider } from './store/AppContext.jsx'
import AuthGate from './components/AuthGate.jsx'
import AppShell from './AppShell.jsx'

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AuthGate>
          <AppShell />
        </AuthGate>
      </AppProvider>
    </AuthProvider>
  )
}

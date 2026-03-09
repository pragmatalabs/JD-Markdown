import { ThemeProvider } from './context/ThemeContext'
import { FileProvider } from './context/FileContext'
import AppLayout from './components/layout/AppLayout'

export default function App() {
  return (
    <ThemeProvider>
      <FileProvider>
        <AppLayout />
      </FileProvider>
    </ThemeProvider>
  )
}

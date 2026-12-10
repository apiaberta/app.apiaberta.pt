import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import DocsLayout from './pages/docs/DocsLayout'
import DocsArticle from './pages/docs/DocsArticle'
import Admin from './pages/Admin'
import Webhooks from './pages/Webhooks'
import Playground from './pages/Playground'
import Settings from './pages/Settings'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/docs" element={<DocsLayout />}>
            <Route index element={<DocsArticle />} />
            <Route path=":slug" element={<DocsArticle />} />
          </Route>
          <Route path="/admin" element={<Admin />} />
          <Route path="/webhooks" element={<Webhooks />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

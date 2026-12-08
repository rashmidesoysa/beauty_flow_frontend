import { useState, useRef, useEffect } from 'react'
import { FaBars, FaUserCircle, FaSignOutAlt, FaUser, FaChevronDown } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import NotificationBell from './NotificationBell'

export default function Header({ toggleSidebar }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login')
  }

  return (
    <header className="bg-cream/90 backdrop-blur border-b border-gray-200 px-4 md:px-8 py-3.5 flex justify-between items-center">
      <button 
        onClick={toggleSidebar}
        className="md:hidden text-gray-800 hover:text-pink-700 transition-colors"
      >
        <FaBars size={24} />
      </button>
      
      <div className="hidden md:block">
        <p className="text-[10px] uppercase tracking-[0.28em] text-pink-600">Beauty Flow studio</p>
        <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
          Welcome back, {user?.name || 'Admin'}
        </h2>
      </div>
      
      <div className="flex items-center gap-4">
        <NotificationBell />
        
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-full pl-1.5 pr-3 py-1.5 text-gray-800 hover:border-pink-300 transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-300 to-purple-600 text-white flex items-center justify-center"><FaUserCircle size={18} /></span>
            <span className="hidden md:inline text-sm font-medium">{user?.name || 'Admin'}</span>
            <FaChevronDown size={12} className="hidden md:block" />
          </button>
          
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lift border border-gray-100 z-50 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b">
                <p className="font-semibold text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <div className="py-2">
                <button onClick={() => { setIsDropdownOpen(false); navigate('/admin/users') }} className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                  <FaUser size={14} />
                  <span>Administrators</span>
                </button>
                <div className="border-t my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-3"
                >
                  <FaSignOutAlt size={14} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
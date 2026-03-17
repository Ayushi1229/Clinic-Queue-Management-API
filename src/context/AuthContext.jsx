import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [nowUser, setNowUser] = useState(null)
    const [pageLoad, setPageLoad] = useState(true)
    const goPage = useNavigate()

    useEffect(() => {
        const oldUser = localStorage.getItem('user')
        const oldToken = localStorage.getItem('token')
        if (oldUser && oldToken) {
            setNowUser(JSON.parse(oldUser))
        }
        setPageLoad(false)
    }, [])

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password })
        const loginData = res.data
        localStorage.setItem('token', loginData.token)
        localStorage.setItem('user', JSON.stringify(loginData.user))
        setNowUser(loginData.user)

        const userRole = loginData.user.role
        if (userRole === 'admin') goPage('/admin')
        else if (userRole === 'doctor') goPage('/doctor')
        else if (userRole === 'receptionist') goPage('/receptionist')
        else goPage('/patient')
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setNowUser(null)
        goPage('/login')
    }

    return (
        <AuthContext.Provider value={{ user: nowUser, login, logout, loading: pageLoad }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)

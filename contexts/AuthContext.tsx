import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User } from '../types';
import { StorageService } from '../services/storage';

interface AuthContextType {
  user: User | null;
  login: (username: string, password?: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  
  // User Management
  users: User[];
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    // Load session
    const storedSession = localStorage.getItem('hwpro_session');
    if (storedSession) {
      setUser(JSON.parse(storedSession));
    }

    // Load users database
    setUsers(StorageService.getUsers());
  }, []);

  const login = async (username: string, password?: string): Promise<boolean> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const foundUser = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    if (foundUser && foundUser.password === password) {
      // Create session object (exclude password)
      const sessionUser = { ...foundUser };
      delete sessionUser.password;
      
      setUser(sessionUser);
      localStorage.setItem('hwpro_session', JSON.stringify(sessionUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hwpro_session');
  };

  // --- User Management ---

  const addUser = (newUser: User) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    StorageService.saveUsers(updatedUsers);
  };

  const updateUser = (updatedUser: User) => {
    const updatedList = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedList);
    StorageService.saveUsers(updatedList);

    // If updating self, update session
    if (user && user.id === updatedUser.id) {
        const sessionUser = { ...updatedUser };
        delete sessionUser.password;
        setUser(sessionUser);
        localStorage.setItem('hwpro_session', JSON.stringify(sessionUser));
    }
  };

  const deleteUser = (id: string) => {
    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);
    StorageService.saveUsers(updatedUsers);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user,
      users,
      addUser,
      updateUser,
      deleteUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
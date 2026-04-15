import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('doorman_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migrate superadmin to Russian name and correct password
      return parsed.map(u => u.id === '1' ? { ...u, name: 'Асхаб', password: '5055' } : u);
    }
    return [
      { id: '1', name: 'Асхаб', password: '5055', role: 'superadmin' },
      { id: '2', name: 'Админ 1', password: '123', role: 'admin' },
      { id: '3', name: 'Сборщик 1', password: '123', role: 'assembler' },
      { id: '4', name: 'Склад 1', password: '123', role: 'warehouse' },
    ];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('doorman_currentUser');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migrate superadmin name
      if (parsed.id === '1') return { ...parsed, name: 'Асхаб', password: '5055' };
      return parsed;
    }
    return null;
  });

  useEffect(() => {
    localStorage.setItem('doorman_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('doorman_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('doorman_currentUser');
    }
  }, [currentUser]);

  const login = (name, password) => {
    const user = users.find(u => u.name.toLowerCase() === name.toLowerCase() && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addUser = (userData) => {
    setUsers(prev => [...prev, { ...userData, id: Date.now().toString() }]);
  };

  const deleteUser = (id) => {
    if (id === '1') return; // Cannot delete Askhab
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const updateUser = (id, updates) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const updateSelf = (updates) => {
    if (!currentUser) return;
    updateUser(currentUser.id, updates);
    setCurrentUser(prev => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, addUser, deleteUser, updateUser, updateSelf }}>
      {children}
    </AuthContext.Provider>
  );
};

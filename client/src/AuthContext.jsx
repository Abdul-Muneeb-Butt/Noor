import { createContext, useContext, useState } from 'react';
import { request } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // The reader stays signed in after the page is closed (token saved in the browser)
  const [reader, setReader] = useState(() => JSON.parse(localStorage.getItem('noor_reader') || 'null'));

  function save({ token, reader }) {
    localStorage.setItem('noor_token', token);
    localStorage.setItem('noor_reader', JSON.stringify(reader));
    setReader(reader);
  }

  async function signup(email, password) {
    save(await request('/auth/signup', { method: 'POST', body: { email, password } }));
  }

  async function login(email, password) {
    save(await request('/auth/login', { method: 'POST', body: { email, password } }));
  }

  function logout() {
    localStorage.removeItem('noor_token');
    localStorage.removeItem('noor_reader');
    setReader(null);
  }

  return (
    <AuthContext.Provider value={{ reader, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
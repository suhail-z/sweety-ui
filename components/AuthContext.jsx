'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { message } from 'antd';
import { homeForRole, workspaceUser } from '../utils/auth';

const AuthContext = createContext({ user: null, setUser: () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const [toast, toastHolder] = message.useMessage();
  const role = user?.role;

  useEffect(() => {
    function forbidden() {
      toast.warning({ key: 'forbidden', content: "You don't have access to that page." });
      workspaceUser().then(profile => {
        setUser(profile);
        router.replace(profile ? homeForRole(profile.role) : '/login');
      }).catch(() => router.replace(role ? homeForRole(role) : '/login'));
    }
    window.addEventListener('sweety:forbidden', forbidden);
    return () => window.removeEventListener('sweety:forbidden', forbidden);
  }, [role, router, toast]);

  return <AuthContext.Provider value={{ user, setUser }}>{toastHolder}{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

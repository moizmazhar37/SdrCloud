export interface AuthUser {
  id: string;
  email: string;
  role: string;
  name?: string;
}

export const getAuthUser = (): AuthUser | null => {
  if (typeof window === 'undefined') return null;

  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');
  const userType = localStorage.getItem('userType');
  const id = localStorage.getItem('_id');

  console.log('getAuthUser check:', { token, email, userType, id });

  if (!token || !email || !userType || !id) {
    return null;
  }

  const user = {
    id,
    email,
    role: userType,
    name: email.split('@')[0] // Use email prefix as name fallback
  };

  console.log('getAuthUser returning:', user);
  return user;
};

export const isAuthenticated = (): boolean => {
  return getAuthUser() !== null;
};

export const signOut = (): void => {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('token');
  localStorage.removeItem('email');
  localStorage.removeItem('userType');
  localStorage.removeItem('_id');
  // Don't remove remembered credentials on signout - only remove auth data
};

// Auth state change listeners
let authListeners: ((user: AuthUser | null) => void)[] = [];

export const onAuthStateChanged = (callback: (user: AuthUser | null) => void) => {
  authListeners.push(callback);

  // Immediately call with current state
  callback(getAuthUser());

  // Return unsubscribe function
  return () => {
    authListeners = authListeners.filter(listener => listener !== callback);
  };
};

export const notifyAuthChange = () => {
  console.log('notifyAuthChange called, listeners:', authListeners.length);
  const user = getAuthUser();
  console.log('notifying listeners with user:', user);
  authListeners.forEach(callback => callback(user));
};
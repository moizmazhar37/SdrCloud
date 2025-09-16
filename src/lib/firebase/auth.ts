

import type { User } from 'firebase/auth';

// Mock user for local development
const mockUser = {
  uid: 'nsGtVbwZFLTPd1Pp2X9ScyNIsGl1',
  email: 'jangel@experience.com',
  displayName: 'Jonny Admin',
  photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocJu3056d1WFJBcZIWoOpvCcn1-g_QMvA3Y3h94aVXmnkxrTuy9r=s96-c',
  // Add other necessary User properties here, casting to any to satisfy the type
} as any as User;


export const signInWithGoogle = async () => {
    // This function is now effectively a mock. It will just resolve,
    // and the onAuthStateChangedHelper will provide the mock user.
    return Promise.resolve(mockUser);
};

export const signOut = async () => {
    // In a mocked environment, this might clear session storage or cookies
    // to simulate a logout, then redirect. For now, it does nothing.
    console.log("Mock sign out successful.");
    return Promise.resolve();
};

export const onAuthStateChangedHelper = (callback: (user: User | null) => void) => {
  // Immediately call the callback with the mock user to simulate a logged-in state.
  callback(mockUser);
  
  // Return an empty unsubscribe function as there's no real listener.
  return () => {};
};

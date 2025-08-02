import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from 'firebase/auth';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  sendEmailVerification
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { UserService } from '../services/firebase/userService';
import type { UserProfile, UserRole } from '../types/user.types';

type UserType = User | null;

interface EnhancedAuthContextType {
  currentUser: UserType;
  userProfile: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithRole: (email: string, password: string, expectedRole: UserRole) => Promise<void>;
  register: (email: string, password: string, displayName: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
  isAdmin: boolean;
  isDoctor: boolean;
  isPatient: boolean;
  loading: boolean;
}

const EnhancedAuthContext = createContext<EnhancedAuthContextType | undefined>(undefined);

export const useEnhancedAuth = () => {
  const context = useContext(EnhancedAuthContext);
  if (context === undefined) {
    throw new Error('useEnhancedAuth must be used within an EnhancedAuthProvider');
  }
  return context;
};

interface EnhancedAuthProviderProps {
  children: ReactNode;
}

export const EnhancedAuthProvider: React.FC<EnhancedAuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user profile when user changes
  const loadUserProfile = async (user: User | null) => {
    if (user) {
      try {
        const profile = await UserService.getUserProfile(user.uid);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error loading user profile:', error);
        setUserProfile(null);
      }
    } else {
      setUserProfile(null);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      // Input validation
      if (!email || !password) {
        throw new Error('Please enter both email and password');
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Password length validation
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Attempt to sign in
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Load user profile
      await loadUserProfile(user);

    } catch (error: any) {
      // More specific error handling
      let errorMessage = 'Failed to log in. Please try again.';

      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          errorMessage = 'Invalid email or password';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/user-disabled':
          errorMessage = 'This account has been disabled. Please contact support.';
          break;
        default:
          errorMessage = error.message || 'An error occurred during login';
      }

      throw new Error(errorMessage);
    }
  };

  const loginWithRole = async (email: string, password: string, expectedRole: UserRole): Promise<void> => {
    try {
      // First perform regular login
      await login(email, password);
      
      // Then verify role
      if (userProfile && userProfile.role !== expectedRole) {
        await signOut(auth);
        throw new Error(`This login is for ${expectedRole}s only. Please use the correct login page for your role.`);
      }

      if (userProfile && !userProfile.isActive) {
        await signOut(auth);
        throw new Error('Your account has been deactivated. Please contact support.');
      }

    } catch (error: any) {
      throw error;
    }
  };

  const register = async (email: string, password: string, displayName: string, role: UserRole): Promise<void> => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName });
      
      // Create user profile in Firestore
      await UserService.createUserProfile(user.uid, email, displayName, role);
      
      // Send email verification
      await sendEmailVerification(user);
      
      // Load the newly created profile
      await loadUserProfile(user);
      
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const resetPassword = async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const updateUserProfile = async (displayName: string): Promise<void> => {
    try {
      if (currentUser) {
        await updateProfile(currentUser, { displayName });
        // Also update in Firestore
        await UserService.updateUserProfile(currentUser.uid, { displayName });
        await refreshUserProfile();
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Check if user profile exists, if not create one
      let profile = await UserService.getUserProfile(result.user.uid);
      if (!profile) {
        // For social login, we might need to redirect to role selection
        // For now, we'll create a patient profile by default
        await UserService.createUserProfile(
          result.user.uid,
          result.user.email || '',
          result.user.displayName || '',
          'patient'
        );
        profile = await UserService.getUserProfile(result.user.uid);
      }
      
      setUserProfile(profile);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const loginWithFacebook = async (): Promise<void> => {
    try {
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Check if user profile exists, if not create one
      let profile = await UserService.getUserProfile(result.user.uid);
      if (!profile) {
        await UserService.createUserProfile(
          result.user.uid,
          result.user.email || '',
          result.user.displayName || '',
          'patient'
        );
        profile = await UserService.getUserProfile(result.user.uid);
      }
      
      setUserProfile(profile);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const sendVerificationEmail = async (): Promise<void> => {
    try {
      if (currentUser) {
        await sendEmailVerification(currentUser);
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const refreshUserProfile = async (): Promise<void> => {
    if (currentUser) {
      await loadUserProfile(currentUser);
    }
  };

  const hasRole = (role: UserRole): boolean => {
    return userProfile?.role === role || false;
  };

  const isAdmin = hasRole('admin');
  const isDoctor = hasRole('doctor');
  const isPatient = hasRole('patient');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      await loadUserProfile(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: EnhancedAuthContextType = {
    currentUser,
    userProfile,
    login,
    loginWithRole,
    register,
    logout,
    resetPassword,
    updateUserProfile,
    loginWithGoogle,
    loginWithFacebook,
    sendVerificationEmail,
    refreshUserProfile,
    hasRole,
    isAdmin,
    isDoctor,
    isPatient,
    loading
  };

  return (
    <EnhancedAuthContext.Provider value={value}>
      {!loading && children}
    </EnhancedAuthContext.Provider>
  );
};

export default EnhancedAuthContext;
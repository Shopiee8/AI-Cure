import { 
    doc, 
    setDoc, 
    getDoc, 
    updateDoc, 
    collection, 
    query, 
    where, 
    getDocs,
    serverTimestamp
  } from 'firebase/firestore';
  import { db } from '../../firebase/config';
  import type { UserProfile, UserRole } from '../../types/user.types';
  
  export class UserService {
    private static readonly USERS_COLLECTION = 'users';
  
    /**
     * Create a new user profile in Firestore
     */
    static async createUserProfile(
      uid: string, 
      email: string, 
      displayName: string, 
      role: UserRole
    ): Promise<void> {
      try {
        const userProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
          uid,
          email,
          displayName,
          role,
          isActive: true,
          profileComplete: false,
          // Initialize role-specific data as empty
          ...(role === 'admin' && { adminData: { permissions: [], department: '', employeeId: '' } }),
          ...(role === 'doctor' && { 
            doctorData: { 
              specialization: '', 
              licenseNumber: '', 
              experience: 0, 
              qualifications: [], 
              consultationFee: 0,
              availability: { days: [], timeSlots: [] }
            } 
          }),
          ...(role === 'patient' && { 
            patientData: { 
              dateOfBirth: new Date(), 
              gender: 'male' as const, 
              phoneNumber: '',
              address: { street: '', city: '', state: '', zipCode: '', country: '' },
              emergencyContact: { name: '', relationship: '', phoneNumber: '' },
              medicalHistory: [],
              allergies: []
            } 
          })
        };
  
        const userDoc = doc(db, this.USERS_COLLECTION, uid);
        await setDoc(userDoc, {
          ...userProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
  
        console.log('User profile created successfully');
      } catch (error) {
        console.error('Error creating user profile:', error);
        throw new Error('Failed to create user profile');
      }
    }
  
    /**
     * Get user profile by UID
     */
    static async getUserProfile(uid: string): Promise<UserProfile | null> {
      try {
        const userDoc = doc(db, this.USERS_COLLECTION, uid);
        const docSnap = await getDoc(userDoc);
  
        if (docSnap.exists()) {
          const data = docSnap.data();
          return {
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          } as UserProfile;
        }
  
        return null;
      } catch (error) {
        console.error('Error getting user profile:', error);
        throw new Error('Failed to get user profile');
      }
    }
  
    /**
     * Update user profile
     */
    static async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
      try {
        const userDoc = doc(db, this.USERS_COLLECTION, uid);
        await updateDoc(userDoc, {
          ...updates,
          updatedAt: serverTimestamp()
        });
  
        console.log('User profile updated successfully');
      } catch (error) {
        console.error('Error updating user profile:', error);
        throw new Error('Failed to update user profile');
      }
    }
  
    /**
     * Get users by role
     */
    static async getUsersByRole(role: UserRole): Promise<UserProfile[]> {
      try {
        const usersRef = collection(db, this.USERS_COLLECTION);
        const q = query(usersRef, where('role', '==', role));
        const querySnapshot = await getDocs(q);
  
        const users: UserProfile[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          users.push({
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          } as UserProfile);
        });
  
        return users;
      } catch (error) {
        console.error('Error getting users by role:', error);
        throw new Error('Failed to get users by role');
      }
    }
  
    /**
     * Check if user has specific role
     */
    static async hasRole(uid: string, role: UserRole): Promise<boolean> {
      try {
        const userProfile = await this.getUserProfile(uid);
        return userProfile?.role === role || false;
      } catch (error) {
        console.error('Error checking user role:', error);
        return false;
      }
    }
  
    /**
     * Activate/Deactivate user
     */
    static async setUserActiveStatus(uid: string, isActive: boolean): Promise<void> {
      try {
        await this.updateUserProfile(uid, { isActive });
      } catch (error) {
        console.error('Error updating user active status:', error);
        throw new Error('Failed to update user status');
      }
    }
  
    /**
     * Mark profile as complete
     */
    static async markProfileComplete(uid: string): Promise<void> {
      try {
        await this.updateUserProfile(uid, { profileComplete: true });
      } catch (error) {
        console.error('Error marking profile complete:', error);
        throw new Error('Failed to mark profile complete');
      }
    }
  }
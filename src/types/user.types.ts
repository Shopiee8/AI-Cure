// User role types and interfaces
export type UserRole = 'admin' | 'doctor' | 'patient';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  profileComplete: boolean;
  
  // Role-specific data
  adminData?: AdminProfile;
  doctorData?: DoctorProfile;
  patientData?: PatientProfile;
}

export interface AdminProfile {
  permissions: string[];
  department: string;
  employeeId: string;
}

export interface DoctorProfile {
  specialization: string;
  licenseNumber: string;
  experience: number;
  qualifications: string[];
  consultationFee: number;
  availability: {
    days: string[];
    timeSlots: string[];
  };
}

export interface PatientProfile {
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  phoneNumber: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phoneNumber: string;
  };
  medicalHistory: string[];
  allergies: string[];
}

export interface RoleSelectionData {
  role: UserRole;
  title: string;
  description: string;
  icon: string;
  features: string[];
  redirectPath: string;
}
export interface User {
  id: string;
  phone: string;
  countryCode: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  email?: string;
  passportNo: string;
  passwordHash: string;
  faceAuthEnabled: boolean;
  fingerprintEnabled: boolean;
  passportDocumentUrl?: string;
  passportParsedData?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OTPVerification {
  id: string;
  phone: string;
  countryCode: string;
  otp: string;
  expiresAt: Date;
  verified: boolean;
  createdAt: Date;
}

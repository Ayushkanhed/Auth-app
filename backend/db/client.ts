import { neon } from "@neondatabase/serverless";
import type { User, OTPVerification } from "./schema";

const DATABASE_URL = process.env.DATABASE_URL || "";

if (!DATABASE_URL) {
  console.warn("DATABASE_URL not set, using in-memory storage");
}

const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

const inMemoryUsers: User[] = [];
const inMemoryOTPs: OTPVerification[] = [];

export const db = {
  async createUser(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    if (sql) {
      const result = await sql`
        INSERT INTO users (
          phone, country_code, first_name, middle_name, last_name, 
          date_of_birth, email, passport_no, password_hash, 
          face_auth_enabled, fingerprint_enabled
        ) VALUES (
          ${user.phone}, ${user.countryCode}, ${user.firstName}, 
          ${user.middleName}, ${user.lastName}, ${user.dateOfBirth}, 
          ${user.email || null}, ${user.passportNo}, ${user.passwordHash}, 
          ${user.faceAuthEnabled}, ${user.fingerprintEnabled}
        )
        RETURNING *
      `;
      return this.mapUserFromDb(result[0]);
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        ...user,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      inMemoryUsers.push(newUser);
      return newUser;
    }
  },

  async findUserByPhone(countryCode: string, phone: string): Promise<User | null> {
    if (sql) {
      const result = await sql`
        SELECT * FROM users 
        WHERE country_code = ${countryCode} AND phone = ${phone}
        LIMIT 1
      `;
      return result.length > 0 ? this.mapUserFromDb(result[0]) : null;
    } else {
      return inMemoryUsers.find(u => u.countryCode === countryCode && u.phone === phone) || null;
    }
  },

  async findUserByPassport(passportNo: string): Promise<User | null> {
    if (sql) {
      const result = await sql`
        SELECT * FROM users 
        WHERE passport_no = ${passportNo}
        LIMIT 1
      `;
      return result.length > 0 ? this.mapUserFromDb(result[0]) : null;
    } else {
      return inMemoryUsers.find(u => u.passportNo === passportNo) || null;
    }
  },

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    if (sql) {
      const setClauses: string[] = [];
      const values: any[] = [];
      
      Object.entries(updates).forEach(([key, value]) => {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        setClauses.push(`${snakeKey} = $${values.length + 1}`);
        values.push(value);
      });
      
      values.push(id);
      const result = await sql`
        UPDATE users 
        SET ${sql.unsafe(setClauses.join(', '))}, updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
      return this.mapUserFromDb(result[0]);
    } else {
      const userIndex = inMemoryUsers.findIndex(u => u.id === id);
      if (userIndex === -1) throw new Error("User not found");
      
      inMemoryUsers[userIndex] = {
        ...inMemoryUsers[userIndex],
        ...updates,
        updatedAt: new Date(),
      };
      return inMemoryUsers[userIndex];
    }
  },

  async createOTP(otp: Omit<OTPVerification, "id" | "createdAt">): Promise<OTPVerification> {
    if (sql) {
      const result = await sql`
        INSERT INTO otp_verifications (
          phone, country_code, otp, expires_at, verified
        ) VALUES (
          ${otp.phone}, ${otp.countryCode}, ${otp.otp}, ${otp.expiresAt.toISOString()}, ${otp.verified}
        )
        RETURNING *
      `;
      return this.mapOTPFromDb(result[0]);
    } else {
      const newOTP: OTPVerification = {
        id: Math.random().toString(36).substr(2, 9),
        ...otp,
        createdAt: new Date(),
      };
      inMemoryOTPs.push(newOTP);
      return newOTP;
    }
  },

  async findLatestOTP(countryCode: string, phone: string): Promise<OTPVerification | null> {
    if (sql) {
      const result = await sql`
        SELECT * FROM otp_verifications 
        WHERE country_code = ${countryCode} AND phone = ${phone}
        ORDER BY created_at DESC
        LIMIT 1
      `;
      return result.length > 0 ? this.mapOTPFromDb(result[0]) : null;
    } else {
      const otps = inMemoryOTPs
        .filter(o => o.countryCode === countryCode && o.phone === phone)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return otps[0] || null;
    }
  },

  async markOTPVerified(id: string): Promise<void> {
    if (sql) {
      await sql`
        UPDATE otp_verifications 
        SET verified = true 
        WHERE id = ${id}
      `;
    } else {
      const otp = inMemoryOTPs.find(o => o.id === id);
      if (otp) otp.verified = true;
    }
  },

  mapUserFromDb(row: any): User {
    return {
      id: row.id,
      phone: row.phone,
      countryCode: row.country_code,
      firstName: row.first_name,
      middleName: row.middle_name,
      lastName: row.last_name,
      dateOfBirth: row.date_of_birth,
      email: row.email,
      passportNo: row.passport_no,
      passwordHash: row.password_hash,
      faceAuthEnabled: row.face_auth_enabled,
      fingerprintEnabled: row.fingerprint_enabled,
      passportDocumentUrl: row.passport_document_url,
      passportParsedData: row.passport_parsed_data,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  },

  mapOTPFromDb(row: any): OTPVerification {
    return {
      id: row.id,
      phone: row.phone,
      countryCode: row.country_code,
      otp: row.otp,
      expiresAt: new Date(row.expires_at),
      verified: row.verified,
      createdAt: new Date(row.created_at),
    };
  },
};

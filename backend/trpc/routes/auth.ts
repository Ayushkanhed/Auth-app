import * as z from "zod";
import { createTRPCRouter, publicProcedure } from "../create-context";
import { db } from "../../db/client";

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashPassword(password: string): string {
  return password;
}

export const authRouter = createTRPCRouter({
  sendOTP: publicProcedure
    .input(z.object({
      countryCode: z.string(),
      phone: z.string(),
    }))
    .mutation(async ({ input }) => {
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      await db.createOTP({
        countryCode: input.countryCode,
        phone: input.phone,
        otp,
        expiresAt,
        verified: false,
      });

      console.log(`OTP for ${input.countryCode}${input.phone}: ${otp}`);
      
      return {
        success: true,
        message: "OTP sent successfully",
        devOTP: otp,
      };
    }),

  verifyOTP: publicProcedure
    .input(z.object({
      countryCode: z.string(),
      phone: z.string(),
      otp: z.string(),
    }))
    .mutation(async ({ input }) => {
      const otpRecord = await db.findLatestOTP(input.countryCode, input.phone);
      
      if (!otpRecord) {
        throw new Error("No OTP found for this phone number");
      }

      if (otpRecord.verified) {
        throw new Error("OTP already used");
      }

      if (new Date() > otpRecord.expiresAt) {
        throw new Error("OTP expired");
      }

      if (otpRecord.otp !== input.otp) {
        throw new Error("Invalid OTP");
      }

      await db.markOTPVerified(otpRecord.id);

      const existingUser = await db.findUserByPhone(input.countryCode, input.phone);

      return {
        success: true,
        userExists: !!existingUser,
        user: existingUser,
      };
    }),

  signup: publicProcedure
    .input(z.object({
      countryCode: z.string(),
      phone: z.string(),
      firstName: z.string(),
      middleName: z.string(),
      lastName: z.string(),
      dateOfBirth: z.string(),
      email: z.string().optional(),
      passportNo: z.string(),
      password: z.string(),
      faceAuthEnabled: z.boolean(),
      fingerprintEnabled: z.boolean(),
    }))
    .mutation(async ({ input }) => {
      const existingUser = await db.findUserByPhone(input.countryCode, input.phone);
      if (existingUser) {
        throw new Error("User already exists");
      }

      const existingPassport = await db.findUserByPassport(input.passportNo);
      if (existingPassport) {
        throw new Error("Passport number already registered");
      }

      const passwordHash = hashPassword(input.password);

      const user = await db.createUser({
        countryCode: input.countryCode,
        phone: input.phone,
        firstName: input.firstName,
        middleName: input.middleName,
        lastName: input.lastName,
        dateOfBirth: input.dateOfBirth,
        email: input.email,
        passportNo: input.passportNo,
        passwordHash,
        faceAuthEnabled: input.faceAuthEnabled,
        fingerprintEnabled: input.fingerprintEnabled,
      });

      return {
        success: true,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
        },
      };
    }),

  verifyForgotPassword: publicProcedure
    .input(z.object({
      countryCode: z.string(),
      phone: z.string(),
      dateOfBirth: z.string(),
      passportNo: z.string(),
      otp: z.string(),
    }))
    .mutation(async ({ input }) => {
      const user = await db.findUserByPhone(input.countryCode, input.phone);
      
      if (!user) {
        throw new Error("User not found");
      }

      if (user.dateOfBirth !== input.dateOfBirth || user.passportNo !== input.passportNo) {
        throw new Error("Invalid credentials");
      }

      const otpRecord = await db.findLatestOTP(input.countryCode, input.phone);
      
      if (!otpRecord || otpRecord.otp !== input.otp || new Date() > otpRecord.expiresAt) {
        throw new Error("Invalid or expired OTP");
      }

      await db.markOTPVerified(otpRecord.id);

      return {
        success: true,
        userId: user.id,
      };
    }),

  resetPassword: publicProcedure
    .input(z.object({
      userId: z.string(),
      newPassword: z.string(),
    }))
    .mutation(async ({ input }) => {
      const passwordHash = hashPassword(input.newPassword);
      
      await db.updateUser(input.userId, {
        passwordHash,
      });

      return {
        success: true,
      };
    }),

  uploadPassport: publicProcedure
    .input(z.object({
      userId: z.string(),
      documentUrl: z.string(),
      parsedData: z.string(),
    }))
    .mutation(async ({ input }) => {
      await db.updateUser(input.userId, {
        passportDocumentUrl: input.documentUrl,
        passportParsedData: input.parsedData,
      });

      return {
        success: true,
      };
    }),
});

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/lib/models/User";
import dbConnect from "@/lib/db";
import crypto from "crypto";
import { transporter } from "@/lib/mail";

export async function POST(req: Request) {
  try {
    const { name, email, password, batch, degree, college } = await req.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { message: "Missing name, email or password" },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    await dbConnect();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user with 'student' role, unverified, and not approved
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      batch,
      degree: degree || "MCA",
      college: college || "CSI Institute of Technology, Thovalai",
      role: "student",
      isApproved: false,
      isEmailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationExpiry: verificationExpiry,
    });

    // Send verification email — dynamically resolve baseUrl using environment variables and request headers
    const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
    const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
    const headerOrigin = req.headers.get("origin") || (forwardedHost ? `${forwardedProto}://${forwardedHost}` : null);

    let baseUrl = 
      process.env.NEXTAUTH_URL || 
      process.env.NEXT_PUBLIC_APP_URL || 
      headerOrigin || 
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) || 
      "http://localhost:3000";

    baseUrl = baseUrl.replace(/\/$/, "");
    const verificationLink = `${baseUrl}/api/auth/verify?token=${verificationToken}`;

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: "Verify your email - MCA Portal",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to MCA Portal!</h2>
          <p>Please click the button below to verify your email address and activate your account.</p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${verificationLink}" style="display: inline-block; background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">Verify Email</a>
          </div>
          <p style="margin-top: 30px; font-size: 14px; color: #666;">If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="font-size: 14px; color: #666; word-break: break-all;">${verificationLink}</p>
          <p style="margin-top: 20px; font-size: 14px; color: #666;">This link will expire in 24 hours.</p>
        </div>
      `,
    });

    return NextResponse.json(
      { message: "Registration successful. Please check your email to verify your account." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

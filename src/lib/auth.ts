import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/database/connection";
import User from "@/database/models/user.model";

const COOKIE_NAME = "rpg_session"

const secret = process.env.AUTH_SECRET;

if(!secret) {
    throw new Error("AUTH_SECRET not configured");
}

const secretKey = new TextEncoder().encode(secret);

export async function createSessionToken(userId: string) {
    return new SignJWT({})
    .setProtectedHeader({alg: "HS256"})
    .setIssuer("rpg-engine")
    .setAudience("rpg-engine-web")
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey)
}


export async function verifySessionToken(token: string) {
    try {
        const {payload} = await jwtVerify(token, secretKey, {
            issuer: "rpg-engine",
            audience: "rpg-engine-web"
        });

        if(!payload.sub){
            return null;
        }

        return payload.sub;
    } catch {
        return null;
    }
}

const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;

export function setSessionCookie (
    response: NextResponse,
    token: string
){
    response.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SEVEN_DAYS_IN_SECONDS
    })
}


export function clearSessionCookie(response: NextResponse) {
    return response.cookies.set(COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0
    })
}


export async function getCurrentUser(){
    const cookieStore = await cookies();

    const token = cookieStore.get(COOKIE_NAME)?.value;

    if(!token) return null;

    const userId = await verifySessionToken(token);

    if(!userId) return null;

    await connectDB();

    const user = await User.findById(userId).select(
        "username email createdAt"
    )

    if(!user) return null;

    return {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
    }
}
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {z} from "zod";

import { connectDB } from "@/database/connection";
import User from "@/database/models/user.model";

import { createSessionToken, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
    username: z.string().trim().min(4).max(25).regex(/^[a-zA-Z0-9_]+$/),
    email: z.string().trim().max(256).pipe(z.email()),
    password: z.string().trim().min(8).max(72)
})

export async function POST (request: NextRequest) {
    try {
        const body = await request.json();

        const validation = registerSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({
                error: "Invalid registration details",
                details: z.flattenError(validation.error)
            },{
                status: 400
            });
        }

        const {username, email, password} = validation.data;

        await connectDB();
        const existingUser = await User.findOne({
            $or: [
                {username: username},
                {email: email}
            ]
        })

        if(existingUser) {
            return NextResponse.json({
                error: "Username or email already exists"
            }, {
                status: 409
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            username,
            email,
            passwordHash
        });

        const userId = user._id.toString();
        const token = await createSessionToken(userId);

        const response  = NextResponse.json({
            success: true,
            user: {
                id: userId,
                email,
                username
            }
        }, {
            status: 201
        })

        setSessionCookie(response, token);

        return response;
    } catch (error) {
        console.error("Registration error:", error);

        // Handle concurrent duplicate registrations
        if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
        ) {
        return NextResponse.json(
            { error: "Username or email already exists" },
            { status: 409 }
        );
        }

        return NextResponse.json(
        { error: "Registration failed" },
        { status: 500 }
        );
    }
}
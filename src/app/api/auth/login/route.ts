import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {z} from "zod";

import { connectDB } from "@/database/connection";
import User from "@/database/models/user.model";

import { createSessionToken, setSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
    email: z.string().trim().max(256).pipe(z.email().toLowerCase()),
    password: z.string().min(1).max(72)
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = loginSchema.safeParse(body);

        if(! validation.success) {
            return NextResponse.json({
                error: "Invalid login details",
                details: z.flattenError(validation.error)
            }, {
                status: 400
            });
        }

        const {email, password} = validation.data;

        await connectDB();

        const user = await User.findOne({
            email
        }).select("+passwordHash");

        if(!user) {
            return NextResponse.json({
                error: "Invalid email or password"
            }, {
                status: 401
            })
        }

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);

        if(!passwordMatches){
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            )
        }

        const userId = user._id.toString();
        const token = await createSessionToken(userId);

        const response = NextResponse.json(
            {
                success: true,
                user: {
                    id: userId,
                    email,
                    username: user.username
                }
            },
            { status: 201}
        )

        setSessionCookie(response, token);
        
        return response;
    } catch (error) {
        console.error("Login error:", error);

        return NextResponse.json(
        { error: "Login failed" },
        { status: 500 }
        );
    }
}
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";

export async function GET() {
    try{
        await connectDB();

        const collection = mongoose.connection.db!.collection(
            "connection_tests"
        );

        const result = await collection.insertOne({
            message: "New Database Created!",
            createdAt: new Date()
        });

        const document = await collection.findOne(
            {_id: result.insertedId}
        )

        return NextResponse.json({
            success: true,
            inserted: document
        }, {status: 201})
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { success: false},
            { status: 500},
        );
    }

}
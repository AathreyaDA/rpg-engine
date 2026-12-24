
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";

export async function GET() {
  try {
    await connectDB();

    return NextResponse.json({
      success: true,
      database: "connected",
      databaseName: mongoose.connection.name,
      readyState: mongoose.connection.readyState,
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    return NextResponse.json(
      {
        success: false,
        database: "disconnected",
        error: "Unable to connect to MongoDB",
      },
      { status: 500 }
    );
  }
}

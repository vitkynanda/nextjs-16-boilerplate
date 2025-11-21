import { NextResponse } from "next/server";
import { db } from "@/db";
import { user } from "@/db/schema";

export async function GET() {
  try {
    const users = await db.query.user.findMany({
      with: {
        roles: {
          with: {
            role: true,
          },
        },
      },
    });
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

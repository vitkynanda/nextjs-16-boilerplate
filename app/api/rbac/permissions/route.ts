import { NextResponse } from "next/server";
import { db } from "@/db";
import { permission } from "@/db/schema";
import { nanoid } from "nanoid";

export async function GET() {
  try {
    const permissions = await db.query.permission.findMany();
    return NextResponse.json(permissions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch permissions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newPermission = await db
      .insert(permission)
      .values({
        id: nanoid(),
        ...body,
      })
      .returning();
    return NextResponse.json(newPermission[0]);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create permission" },
      { status: 500 }
    );
  }
}

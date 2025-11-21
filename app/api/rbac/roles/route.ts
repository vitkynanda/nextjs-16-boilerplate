import { NextResponse } from "next/server";
import { db } from "@/db";
import { role } from "@/db/schema";
import { nanoid } from "nanoid";

export async function GET() {
  try {
    const roles = await db.query.role.findMany({
      with: {
        permissions: {
          with: {
            permission: true,
          },
        },
      },
    });
    return NextResponse.json(roles);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch roles" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newRole = await db
      .insert(role)
      .values({
        id: nanoid(),
        ...body,
      })
      .returning();
    return NextResponse.json(newRole[0]);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create role" },
      { status: 500 }
    );
  }
}

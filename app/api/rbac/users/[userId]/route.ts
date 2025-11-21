import { NextResponse } from "next/server";
import { db } from "@/db";
import { userRole } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const body = await request.json();
    const { roles } = body;

    // Update roles if provided
    if (roles && Array.isArray(roles)) {
      // Delete existing roles
      await db.delete(userRole).where(eq(userRole.userId, userId));

      // Insert new roles
      if (roles.length > 0) {
        await db.insert(userRole).values(
          roles.map((roleId: string) => ({
            userId: userId,
            roleId: roleId,
          }))
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

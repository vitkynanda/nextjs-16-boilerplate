import { NextResponse } from "next/server";
import { db } from "@/db";
import { role, rolePermission } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { permissions, ...roleData } = body;

    // Update role details
    const updatedRole = await db
      .update(role)
      .set({
        ...roleData,
        updatedAt: new Date(),
      })
      .where(eq(role.id, id))
      .returning();

    if (!updatedRole.length) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 });
    }

    // Update permissions if provided
    if (permissions && Array.isArray(permissions)) {
      // Delete existing permissions
      await db.delete(rolePermission).where(eq(rolePermission.roleId, id));

      // Insert new permissions
      if (permissions.length > 0) {
        await db.insert(rolePermission).values(
          permissions.map((permissionId: string) => ({
            roleId: id,
            permissionId: permissionId,
          }))
        );
      }
    }

    return NextResponse.json(updatedRole[0]);
  } catch (error) {
    console.error("Error updating role:", error);
    return NextResponse.json(
      { error: "Failed to update role" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if system role
    const existingRole = await db.query.role.findFirst({
      where: eq(role.id, id),
    });

    if (existingRole?.isSystem) {
      return NextResponse.json(
        { error: "Cannot delete system role" },
        { status: 400 }
      );
    }

    await db.delete(role).where(eq(role.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting role:", error);
    return NextResponse.json(
      { error: "Failed to delete role" },
      { status: 500 }
    );
  }
}

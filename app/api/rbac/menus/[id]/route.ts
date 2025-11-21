import { NextResponse } from "next/server";
import { db } from "@/db";
import { menuItem, menuRole } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { roles, ...menuData } = body;

    // Update menu details
    const updatedMenu = await db
      .update(menuItem)
      .set({
        ...menuData,
        updatedAt: new Date(),
      })
      .where(eq(menuItem.id, id))
      .returning();

    if (!updatedMenu.length) {
      return NextResponse.json({ error: "Menu not found" }, { status: 404 });
    }

    // Update roles if provided
    if (roles && Array.isArray(roles)) {
      // Delete existing roles
      await db.delete(menuRole).where(eq(menuRole.menuId, id));

      // Insert new roles
      if (roles.length > 0) {
        await db.insert(menuRole).values(
          roles.map((roleId: string) => ({
            menuId: id,
            roleId: roleId,
          }))
        );
      }
    }

    return NextResponse.json(updatedMenu[0]);
  } catch (error) {
    console.error("Error updating menu:", error);
    return NextResponse.json(
      { error: "Failed to update menu" },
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
    await db.delete(menuItem).where(eq(menuItem.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting menu:", error);
    return NextResponse.json(
      { error: "Failed to delete menu" },
      { status: 500 }
    );
  }
}

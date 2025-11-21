import { NextResponse } from "next/server";
import { db } from "@/db";
import { menuItem } from "@/db/schema";
import { asc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function GET() {
  try {
    const allMenus = await db.query.menuItem.findMany({
      orderBy: [asc(menuItem.order)],
      with: {
        permissions: {
          with: {
            permission: true,
          },
        },
        roles: {
          with: {
            role: true,
          },
        },
      },
    });

    // Build tree
    const menuMap = new Map();
    const rootMenus: any[] = [];

    // First pass: create map and initialize children array
    allMenus.forEach((menu) => {
      menuMap.set(menu.id, { ...menu, children: [] });
    });

    // Second pass: link children to parents
    allMenus.forEach((menu) => {
      if (menu.parentId) {
        const parent = menuMap.get(menu.parentId);
        if (parent) {
          parent.children.push(menuMap.get(menu.id));
        }
      } else {
        rootMenus.push(menuMap.get(menu.id));
      }
    });

    return NextResponse.json(rootMenus);
  } catch (error) {
    console.error("Error fetching menus:", error);
    return NextResponse.json(
      { error: "Failed to fetch menus" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newMenu = await db
      .insert(menuItem)
      .values({
        id: nanoid(),
        ...body,
      })
      .returning();
    return NextResponse.json(newMenu[0]);
  } catch (error) {
    console.error("Error creating menu:", error);
    return NextResponse.json(
      { error: "Failed to create menu" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getUserRoles } from "@/lib/rbac";
import { getSession } from "@/lib/auth-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getSession();
    const { userId } = await params;

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Users can only get their own roles unless they have admin permission
    if (session.user.id !== userId) {
      // TODO: Check if user has permission to view other users' roles
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const roles = await getUserRoles(userId);

    return NextResponse.json(roles);
  } catch (error: any) {
    console.error("Error fetching user roles:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

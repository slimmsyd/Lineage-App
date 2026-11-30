import { NextResponse } from "next/server";
import { findSessionUser } from "@/lib/familyWorkspace";
import { acceptInvitationForUser } from "@/lib/invitations";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await acceptInvitationForUser({ id: params.id }, user);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ success: true, alreadyMember: result.alreadyMember });
  } catch (error) {
    console.error("Error accepting invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to accept invitation" },
      { status: 500 }
    );
  }
}

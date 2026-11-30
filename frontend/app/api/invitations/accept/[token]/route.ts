import { NextResponse } from "next/server";
import { findSessionUser } from "@/lib/familyWorkspace";
import { acceptInvitationForUser, hashInviteToken, normalizeEmail } from "@/lib/invitations";

export async function POST(
  request: Request,
  { params }: { params: { token: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
    if (email && email !== normalizeEmail(user.email)) {
      return NextResponse.json(
        { success: false, error: "Not authorized to accept this invitation" },
        { status: 403 }
      );
    }

    const relationship = typeof body?.relationshipToInviter === "string"
      ? body.relationshipToInviter
      : undefined;
    const result = await acceptInvitationForUser(
      { tokenHash: hashInviteToken(params.token) },
      user,
      relationship
    );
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

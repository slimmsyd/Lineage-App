import { NextResponse } from "next/server";
import { avatarOwnerId, decodeAvatarId } from "@/lib/avatars";
import { currentAccount, setAccountAvatar } from "@/lib/account-user";
import { createAvatarSignedUrl, removeAvatarObject } from "@/lib/supabaseAdmin";

async function ownedPath(fileId: string) {
  const account = await currentAccount();
  if (!account) {
    return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) };
  }
  const storagePath = decodeAvatarId(fileId);
  if (!storagePath || avatarOwnerId(storagePath) !== account.id) {
    return { error: NextResponse.json({ success: false, error: "File not found" }, { status: 404 }) };
  }
  return { account, storagePath };
}

export async function GET(
  _request: Request,
  { params }: { params: { fileId: string } }
) {
  try {
    const owned = await ownedPath(params.fileId);
    if ("error" in owned && owned.error) {
      return owned.error;
    }
    const url = await createAvatarSignedUrl(owned.storagePath);
    return NextResponse.redirect(url);
  } catch (error) {
    console.error("Error retrieving avatar:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to retrieve file",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { fileId: string } }
) {
  try {
    const owned = await ownedPath(params.fileId);
    if ("error" in owned && owned.error) {
      return owned.error;
    }
    await removeAvatarObject(owned.storagePath);
    if (owned.account.avatarPath === owned.storagePath) {
      await setAccountAvatar(owned.account.id, null);
    }
    return NextResponse.json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting avatar:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete file",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { avatarObjectName, encodeAvatarId } from "@/lib/avatars";
import { currentAccount, setAccountAvatar } from "@/lib/account-user";
import {
  AVATAR_FILE_SIZE_LIMIT,
  createAvatarSignedUrl,
  uploadAvatarObject,
} from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const account = await currentAccount();
    if (!account) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const requestedUserId = formData.get("userId");
    if (typeof requestedUserId === "string" && requestedUserId && requestedUserId !== account.id) {
      return NextResponse.json(
        { success: false, error: "You can only update your own avatar" },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/") || file.size > AVATAR_FILE_SIZE_LIMIT) {
      return NextResponse.json(
        { success: false, error: "Avatar must be an image of 5 MB or smaller" },
        { status: 400 }
      );
    }

    const storagePath = avatarObjectName(account.id, file.name);
    await uploadAvatarObject(
      storagePath,
      Buffer.from(await file.arrayBuffer()),
      file.type || "application/octet-stream"
    );
    await setAccountAvatar(account.id, storagePath);
    const profileImage = await createAvatarSignedUrl(storagePath);

    return NextResponse.json({
      success: true,
      fileId: encodeAvatarId(storagePath),
      avatarPath: storagePath,
      profileImage,
      authenticatedUrl: profileImage,
    });
  } catch (error) {
    console.error("Error uploading profile image:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Server Error",
      },
      { status: 500 }
    );
  }
}

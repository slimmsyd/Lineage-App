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
    const userId = formData.get("userId");

    if (!(file instanceof File) || typeof userId !== "string" || !userId) {
      return NextResponse.json(
        { success: false, error: "File and userId are required" },
        { status: 400 }
      );
    }

    if (userId !== account.id) {
      return NextResponse.json(
        { success: false, error: "You can only update your own avatar" },
        { status: 403 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "Avatar must be an image" },
        { status: 400 }
      );
    }

    if (file.size > AVATAR_FILE_SIZE_LIMIT) {
      return NextResponse.json(
        { success: false, error: "Avatar must be 5 MB or smaller" },
        { status: 400 }
      );
    }

    const storagePath = avatarObjectName(account.id, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    await uploadAvatarObject(storagePath, buffer, file.type || "application/octet-stream");
    await setAccountAvatar(account.id, storagePath);

    return NextResponse.json({
      success: true,
      fileId: encodeAvatarId(storagePath),
      avatarPath: storagePath,
      filename: file.name,
      url: await createAvatarSignedUrl(storagePath),
    });
  } catch (error) {
    console.error("Error uploading avatar:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to upload file",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { encodeAvatarId } from "@/lib/avatars";
import { currentAccount } from "@/lib/account-user";
import { createAvatarSignedUrl, listAvatarObjects } from "@/lib/supabaseAdmin";

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const account = await currentAccount();
    if (!account) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (params.userId !== account.id) {
      return NextResponse.json(
        { success: false, error: "You can only list your own avatars" },
        { status: 403 }
      );
    }

    const files = await listAvatarObjects(account.id);
    const images = await Promise.all(
      files.map(async (file) => {
        const storagePath = `${account.id}/${file.name}`;
        return {
          id: encodeAvatarId(storagePath),
          filename: file.name,
          contentType: file.metadata?.mimetype || "image/*",
          size: file.metadata?.size || 0,
          uploadDate: file.created_at || file.updated_at || new Date().toISOString(),
          metadata: {
            userId: account.id,
            type: "profile",
            originalName: file.name,
            contentType: file.metadata?.mimetype || "image/*",
            size: file.metadata?.size || 0,
            uploadDate: file.created_at || new Date().toISOString(),
          },
          url: await createAvatarSignedUrl(storagePath),
        };
      })
    );

    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error("Error listing avatars:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to list files",
      },
      { status: 500 }
    );
  }
}

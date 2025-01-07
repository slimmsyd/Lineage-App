import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/app/api/lib/db";
import { authOptions } from "../lib/authOptions";

export async function DELETE(request: Request) {

    const body = await request.json();
    const {email} = body;


  try {
    // Get the current session
    


    // Delete the user and all related ProspalLinks (cascade delete)
    await db.user.delete({
      where: {
        email: email
      },
    });

    return NextResponse.json(
      { message: "Account deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 }
    );
  }
}

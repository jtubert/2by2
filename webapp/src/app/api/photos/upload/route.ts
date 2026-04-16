import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const imageFile = formData.get("image") as File | null;
  const existingPhotoId = formData.get("existingPhotoId") as string | null;
  const filter = formData.get("filter") as string || "";

  if (!imageFile) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  // Save file to disk
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const ext = imageFile.name?.split(".").pop() || "jpg";
  const filename = `${uuidv4()}.${ext}`;
  const filepath = path.join(uploadsDir, filename);
  const bytes = await imageFile.arrayBuffer();
  await writeFile(filepath, Buffer.from(bytes));

  const imageUrl = `/uploads/${filename}`;

  if (existingPhotoId) {
    // Complete an existing half-photo (make it full)
    const existingPhoto = await prisma.photo.findUnique({
      where: { id: existingPhotoId },
      include: { user: true },
    });

    if (!existingPhoto || existingPhoto.state !== "half") {
      return NextResponse.json(
        { error: "Photo not available for completion" },
        { status: 400 }
      );
    }

    const updated = await prisma.photo.update({
      where: { id: existingPhotoId },
      data: {
        state: "full",
        imageFullUrl: imageUrl,
        userFullId: currentUser.id,
        filter,
      },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        userFull: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
      },
    });

    // Notify the original user
    await prisma.notification.create({
      data: {
        type: "complete",
        content: `${currentUser.username} completed a 2by2 with your photo!`,
        photoId: existingPhotoId,
        userId: existingPhoto.userId,
        byUserId: currentUser.id,
      },
    });

    return NextResponse.json(updated);
  } else {
    // Create a new half-photo
    const photo = await prisma.photo.create({
      data: {
        state: "half",
        imageHalfUrl: imageUrl,
        userId: currentUser.id,
      },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        userFull: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
      },
    });

    return NextResponse.json(photo);
  }
}

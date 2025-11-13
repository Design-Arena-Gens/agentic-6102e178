import { NextRequest, NextResponse } from "next/server";
import { streamDriveImage } from "@/lib/googleDrive";

export async function GET(request: NextRequest) {
  const fileId = request.nextUrl.searchParams.get("fileId");
  if (!fileId) {
    return NextResponse.json(
      { error: "Missing fileId query parameter" },
      { status: 400 },
    );
  }

  try {
    const { data, contentType, fileName } = await streamDriveImage(fileId);
    const body = new Uint8Array(
      data.buffer.slice(
        data.byteOffset,
        data.byteOffset + data.byteLength,
      ),
    );
    return new NextResponse(body as unknown as BodyInit, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename=\"${fileName}\"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to retrieve image",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

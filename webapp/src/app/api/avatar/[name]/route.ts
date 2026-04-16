import { NextRequest, NextResponse } from "next/server";

// Generate a simple SVG avatar based on name
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const decodedName = decodeURIComponent(name);
  const initials = decodedName
    .split(/[\s_]+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Generate consistent color from name
  let hash = 0;
  for (let i = 0; i < decodedName.length; i++) {
    hash = decodedName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  const color = `hsl(${hue}, 60%, 45%)`;
  const lightColor = `hsl(${hue}, 60%, 90%)`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="${lightColor}" rx="100"/>
    <text x="100" y="100" text-anchor="middle" dominant-baseline="central"
      font-family="sans-serif" font-size="72" font-weight="600" fill="${color}">
      ${initials}
    </text>
  </svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

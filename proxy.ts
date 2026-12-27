import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE = "access_token";

interface MeResponse {
  user?: { role?: string };
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const toLogin = () => {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  };

  if (!request.cookies.get(ACCESS_COOKIE)?.value) return toLogin();

  const apiUrl = (
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/v1/auth/me`, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
  } catch (error) {
    console.warn("Admin gate could not reach the API", error);
    return NextResponse.next();
  }

  if (res.status === 401) return toLogin();
  if (!res.ok) return NextResponse.next();

  const body = (await res.json()) as MeResponse;
  if (body.user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/staff-only", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

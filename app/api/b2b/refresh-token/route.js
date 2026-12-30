import { NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import { getJwtSecretBytes } from "@/lib/jwtSecret";

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : req.cookies.get("b2b_token")?.value || req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "No active token provided for refresh" },
        { status: 401 }
      );
    }

    const secret = getJwtSecretBytes();
    let payload;
    try {
      const verified = await jwtVerify(token, secret);
      payload = verified.payload;
    } catch {
      const res = NextResponse.json(
        { success: false, message: "Invalid or expired token. Please sign in again." },
        { status: 401 }
      );
      res.cookies.delete("b2b_token");
      return res;
    }

    if (!payload?.userId && !payload?.id && !payload?.email) {
      return NextResponse.json(
        { success: false, message: "Invalid token claims" },
        { status: 401 }
      );
    }

    const renewedToken = await new SignJWT({
      ...(payload.userId ? { userId: payload.userId } : {}),
      ...(payload.id ? { id: payload.id } : {}),
      ...(payload.email ? { email: payload.email } : {}),
      ...(payload.role ? { role: payload.role } : {}),
      ...(payload.accountType ? { accountType: payload.accountType } : {}),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30d")
      .sign(secret);

    const response = NextResponse.json({
      success: true,
      token: renewedToken,
      message: "Token refreshed successfully",
    });

    response.cookies.set("b2b_token", renewedToken, {
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Token refresh failed" },
      { status: 500 }
    );
  }
}

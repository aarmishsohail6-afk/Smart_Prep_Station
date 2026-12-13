import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { errorResponse } from "@/lib/api-response";

type RouteHandler = (
  req: NextRequest,
  context: { session: any; params?: any }
) => Promise<NextResponse>;

export function withAuth(handler: RouteHandler) {
  return async (req: NextRequest, { params }: { params?: any } = {}) => {
    const session = await auth();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    return handler(req, { session, params });
  };
}

export function withAdminAuth(handler: RouteHandler) {
  return async (req: NextRequest, { params }: { params?: any } = {}) => {
    const session = await auth();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if ((session.user as any).role !== "ADMIN") {
      return errorResponse("Forbidden — Admin access required", 403);
    }

    return handler(req, { session, params });
  };
}

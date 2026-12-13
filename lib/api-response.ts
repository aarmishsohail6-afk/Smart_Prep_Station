import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  status: number = 200,
  headers?: Record<string, string>  
) {
  return NextResponse.json(
    { success: true, data },
    { status, headers }
  );
}

export function errorResponse(
  message: string,
  status: number = 400,
  extra?: Record<string, unknown>
) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status });
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
  headers?: Record<string, string>  
) {
  return NextResponse.json(
    {
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    },
    { headers }
  );
}


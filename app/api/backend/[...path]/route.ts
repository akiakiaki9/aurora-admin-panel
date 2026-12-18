import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const pathWithSlash = path.join("/").replace(/\/+$/, "") + "/";
  const target = new URL(`/api/${pathWithSlash}${request.nextUrl.search}`, API_URL);
  const cookie = request.headers.get("cookie");
  const method = request.method;

  const headers = new Headers();
  if (cookie) headers.set("cookie", cookie);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  if (!["GET", "HEAD"].includes(method)) {
    const csrf =
      request.headers.get("x-csrftoken") ||
      request.cookies.get("csrftoken")?.value;
    if (csrf) headers.set("x-csrftoken", csrf);
  }

  const origin = request.headers.get("origin");
  if (origin) headers.set("origin", origin);
  const referer = request.headers.get("referer");
  if (referer) headers.set("referer", referer);

  const body = ["GET", "HEAD"].includes(method)
    ? undefined
    : Buffer.from(await request.arrayBuffer());

  const upstream = await fetch(target, {
    method,
    headers,
    body,
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  responseHeaders.set("Cache-Control", "no-store");
  const upstreamContentType = upstream.headers.get("content-type");
  if (upstreamContentType) responseHeaders.set("content-type", upstreamContentType);

  const setCookie = upstream.headers.get("set-cookie");
  if (setCookie) {
    for (const cookieHeader of setCookie.split(/,(?=[^;]+=[^;]+)/)) {
      responseHeaders.append("set-cookie", cookieHeader);
    }
  }

  const data = await upstream.arrayBuffer();
  if (upstream.status === 204 || upstream.status === 304) {
    return new NextResponse(null, {
      status: upstream.status,
      headers: responseHeaders,
    });
  }

  if (upstream.ok && path.join("/") === "media-upload-token") {
    const payload = JSON.parse(new TextDecoder().decode(data));
    const publicApiUrl = process.env.DJANGO_PUBLIC_API_URL || API_URL;
    payload.upload_url = new URL("/api/dish-media/", publicApiUrl).toString();
    return NextResponse.json(payload, { status: upstream.status, headers: responseHeaders });
  }

  return new NextResponse(data, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };

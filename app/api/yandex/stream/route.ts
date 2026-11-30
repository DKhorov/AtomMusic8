import { NextRequest, NextResponse } from "next/server";
import { getYandexTimeoutMs, resolveYandexDirectUrl } from "../_helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    const trackId = (request.nextUrl.searchParams.get("id") || "").trim();
    if (!trackId) {
        return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    try {
        const directUrl = await resolveYandexDirectUrl(trackId);
        if (!directUrl) {
            return NextResponse.json({ error: "Track unavailable" }, { status: 404 });
        }

        const rangeHeader = request.headers.get("range");
        const upstreamRes = await fetch(directUrl, {
            headers: {
                ...(rangeHeader ? { Range: rangeHeader } : {}),
                "User-Agent": "Yandex-Music-API",
            },
            signal: AbortSignal.timeout(getYandexTimeoutMs()),
        });

        if (!upstreamRes.ok && upstreamRes.status !== 206) {
            return NextResponse.json({ error: "Failed to fetch stream" }, { status: upstreamRes.status });
        }

        const headers = new Headers();
        headers.set("Content-Type", upstreamRes.headers.get("Content-Type") || "audio/mpeg");
        headers.set("Accept-Ranges", "bytes");
        const contentLength = upstreamRes.headers.get("Content-Length");
        if (contentLength) headers.set("Content-Length", contentLength);
        const contentRange = upstreamRes.headers.get("Content-Range");
        if (contentRange) headers.set("Content-Range", contentRange);
        headers.set("Cache-Control", "private, max-age=300");

        return new NextResponse(upstreamRes.body, {
            status: upstreamRes.status,
            headers,
        });
    } catch (error) {
        console.error("Yandex stream error:", error);
        return NextResponse.json({ error: "Stream error" }, { status: 502 });
    }
}

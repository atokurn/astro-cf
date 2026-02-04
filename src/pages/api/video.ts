export const prerender = false; // Ensure this is treated as a server-side endpoint

import type { APIRoute } from 'astro';

// ============================================
// SECURITY: URL Validation & SSRF Protection
// ============================================

const ALLOWED_DOMAINS = [
    "whatbox.ca",
    "panda.whatbox.ca",
    "santol.whatbox.ca",
    "greip.whatbox.ca",
    "storage.googleapis.com",
    "cloudflare.com",
    "r2.cloudflarestorage.com"
];

function isPrivateIP(hostname: string): boolean {
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
        return true;
    }

    const privateRanges = [
        /^10\./,                    // 10.0.0.0/8
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12
        /^192\.168\./,              // 192.168.0.0/16
        /^169\.254\./,              // Link-local
        /^0\./,                     // 0.0.0.0/8
        /^100\.(6[4-9]|[7-9][0-9]|1[0-2][0-7])\./, // Carrier-grade NAT
    ];

    return privateRanges.some(range => range.test(hostname));
}

function validateUrl(urlString: string): string | null {
    try {
        const url = new URL(urlString);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            return "Invalid protocol";
        }
        if (isPrivateIP(url.hostname)) {
            return "Internal address blocked";
        }
        const isAllowed = ALLOWED_DOMAINS.some(domain =>
            url.hostname === domain || url.hostname.slice(-domain.length - 1) === `.${domain}`
        );
        if (!isAllowed) {
            return `Domain not whitelisted: ${url.hostname}`;
        }
        return null;
    } catch {
        return "Invalid URL";
    }
}

export const GET: APIRoute = async ({ request }) => {
    const url = new URL(request.url);
    const videoUrl = url.searchParams.get("url");

    if (!videoUrl) {
        return new Response("Missing url", { status: 400 });
    }

    const validationError = validateUrl(videoUrl);
    if (validationError) {
        return new Response(validationError, { status: 403 });
    }

    try {
        const targetUrl = new URL(videoUrl);
        const username = targetUrl.username;
        const password = targetUrl.password;

        // Remove credentials from URL
        targetUrl.username = "";
        targetUrl.password = "";
        const cleanUrl = targetUrl.toString();

        const headers = new Headers();

        // Add Range support
        const range = request.headers.get("Range");
        if (range) {
            headers.set("Range", range);
        }

        // Add Auth header if credentials existed
        if (username && password) {
            const auth = btoa(`${username}:${password}`);
            headers.set("Authorization", `Basic ${auth}`);
        }

        const response = await fetch(cleanUrl, { headers });

        // Create streaming response
        const newHeaders = new Headers(response.headers);

        // CORS headers for the player
        newHeaders.set("Access-Control-Allow-Origin", "*");
        newHeaders.set("Access-Control-Allow-Methods", "GET, OPTIONS");

        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: newHeaders
        });

    } catch (err) {
        return new Response("Server Error", { status: 500 });
    }
};

/** biome-ignore-all lint/suspicious/noExplicitAny: <> */
"use server";

import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";

const API_DOMAIN =
  process.env.NEXT_PUBLIC_NICEHASH_ENV === "production"
    ? "https://api2.nicehash.com"
    : "https://api-test.nicehash.com";

const API_KEY = process.env.NICEHASH_API_KEY!;
const API_SECRET = process.env.NICEHASH_API_SECRET!;
const ORG_ID = process.env.NICEHASH_ORG_ID!;

/**
 * 🔒 Ký yêu cầu NiceHash theo chuẩn HMAC-SHA256
 */
function signRequest(
  method: string,
  path: string,
  query: string = "",
  body: string = ""
) {
  const xTime = Date.now().toString();
  const xNonce = uuidv4();
  const input = [
    API_KEY,
    xTime,
    xNonce,
    "",
    ORG_ID,
    "",
    method.toUpperCase(),
    path,
    query,
  ];

  if (body) input.push(body);

  // Nối các phần bằng ký tự zero byte
  const message = input.join("\0");
  const signature = crypto
    .createHmac("sha256", Buffer.from(API_SECRET, "utf8"))
    .update(Buffer.from(message, "latin1"))
    .digest("hex");

  const xAuth = `${API_KEY}:${signature}`;

  return { xTime, xNonce, xAuth };
}

export async function nicehashRequest<T = any>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  endpoint: string,
  queryParams?: Record<string, string>,
  body?: Record<string, any>
): Promise<T> {
  const query =
    queryParams && Object.keys(queryParams).length > 0
      ? new URLSearchParams(queryParams).toString()
      : "";

  const path = `/main/api/v2${endpoint}`;

  const fullUrl = `${API_DOMAIN}${path}${query ? `?${query}` : ""}`;

  const bodyStr = body ? JSON.stringify(body) : "";

  const { xTime, xNonce, xAuth } = signRequest(method, path, query, bodyStr);

  const headers = {
    "Content-Type": "application/json",
    "X-Time": xTime,
    "X-Nonce": xNonce,
    "X-Organization-Id": ORG_ID,
    "X-Request-Id": uuidv4(),
    "X-Auth": xAuth,
  };

  const res = await fetch(fullUrl, {
    method,
    headers,
    body: bodyStr || undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(
      `NiceHash API error (${res.status}): ${JSON.stringify(error)}`
    );
  }

  return res.json();
}

import https from "node:https";

const STORE_HOST = "uncut-packaging.myshopify.com";
const STORE_ORIGIN = `https://${STORE_HOST}`;

function headerValue(value: string | string[] | undefined): string | null {
  if (!value) return null;

  return Array.isArray(value) ? (value[0] ?? null) : value;
}

/**
 * Follows a Shopify Online Store redirect (renamed product or collection
 * handles) and returns a same-site path on this storefront.
 */
export function resolveStorefrontRedirect(
  pathname: string,
): Promise<string | null> {
  return new Promise((resolve) => {
    const req = https.get(
      `${STORE_ORIGIN}${pathname}`,
      {
        headers: {
          Accept: "text/html",
          "User-Agent": "UncutPackagingStorefront/1.0",
        },
      },
      (res) => {
        res.resume();
        const status = res.statusCode ?? 0;

        if (status < 300 || status >= 400) {
          resolve(null);

          return;
        }

        const location = headerValue(res.headers.location);

        if (!location) {
          resolve(null);

          return;
        }

        let nextPath: string;

        try {
          const url = new URL(location, STORE_ORIGIN);

          if (
            url.hostname !== STORE_HOST &&
            url.hostname !== "www.uncutpackaging.com"
          ) {
            resolve(null);

            return;
          }
          nextPath = url.pathname;
        } catch {
          resolve(null);

          return;
        }

        const normalized = nextPath.replace(/\/$/, "") || "/";
        const requested = pathname.replace(/\/$/, "") || "/";

        if (
          !/^\/(products|collections)\/[a-z0-9-]+$/.test(normalized) ||
          normalized === requested
        ) {
          resolve(null);

          return;
        }

        resolve(normalized);
      },
    );

    req.on("error", () => resolve(null));
    req.setTimeout(8000, () => {
      req.destroy();
      resolve(null);
    });
  });
}

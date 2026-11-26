import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

// Next 16 renamed middleware.ts to proxy.ts. The next-intl middleware is what
// redirects the unprefixed "/" to "/en" and keeps "/en" and "/fa" prefixed.
export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};

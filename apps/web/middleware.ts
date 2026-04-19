export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pipelines/:path*",
    "/runs/:path*",
    "/connections/:path*",
    "/settings/:path*"
  ]
};

import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const googleEnabled =
    Boolean(process.env.AUTH_GOOGLE_ID?.length) && Boolean(process.env.AUTH_GOOGLE_SECRET?.length);
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading…</div>}>
      <LoginForm googleEnabled={googleEnabled} />
    </Suspense>
  );
}

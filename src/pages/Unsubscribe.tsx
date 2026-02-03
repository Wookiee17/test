import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import config from "@/config/env";

type Status = "idle" | "loading" | "success" | "error";

export const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token")?.trim() || "", [searchParams]);

  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Missing or invalid unsubscribe token.");
        return;
      }

      setStatus("loading");
      setMessage("");

      // Construct API URL. Endpoint is expected to be an ID or path in env, e.g. "A283417E" or "api/unsubscribe"
      const endpoint = "E424BDE8";
      const base = config.api.baseUrl.replace(/\/$/, "");

      // Primary attempt: POST with JSON body { token }
      try {
        const res = await fetch(`${base}/${endpoint}?token=${encodeURIComponent(token)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          }
        });

        if (!res.ok) {
          // If server doesn't accept POST, try GET with query param
          if (res.status === 405) throw new Error("METHOD_NOT_ALLOWED");
          const text = await res.text();
          throw new Error(text || `Request failed with status ${res.status}`);
        }

        const data = await res.json().catch(() => ({}));
        const successMsg = (data && (data.message || data.msg)) || "You have been unsubscribed from Saleslife emails.";
        setStatus("success");
        setMessage(successMsg);
        return;
      } catch (e: unknown) {
        // Fallback attempt: GET with token in query string
        try {
          const res = await fetch(`${base}/${endpoint}?token=${encodeURIComponent(token)}`, {
            method: "GET",
          });
          if (!res.ok) {
            const text = await res.text();
            throw new Error(text || `Request failed with status ${res.status}`);
          }
          const data = await res.json().catch(() => ({}));
          const successMsg = (data && (data.message || data.msg)) || "You have been unsubscribed from Saleslife emails.";
          setStatus("success");
          setMessage(successMsg);
          return;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          setStatus("error");
          setMessage(
            msg.includes("METHOD_NOT_ALLOWED")
              ? "Unsubscribe service did not accept the request method. Please try again later."
              : msg || "We couldn't complete your unsubscribe request. Please try again later."
          );
        }
      }
    };

    // Auto-run on mount
    run();
  }, [token]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-full flex items-center justify-center bg-primary/10">
            {/* Mail icon */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-teams-icon-hover">
              <path d="M1.5 8.67v6.58A3.75 3.75 0 0 0 5.25 19h13.5A3.75 3.75 0 0 0 22.5 15.25V8.67l-8.72 5.05a3.75 3.75 0 0 1-3.56 0L1.5 8.67Z" />
              <path d="M22.5 6.75A3.75 3.75 0 0 0 18.75 3h-13.5A3.75 3.75 0 0 0 1.5 6.75v.26l9.16 5.3a2.25 2.25 0 0 0 2.18 0l9.16-5.3v-.26Z" />
            </svg>
          </div>
          <h1 className="text-xs font-semibold text-foreground">Email Unsubscribe</h1>
        </div>

        {status === "loading" && (
          <div className="flex flex-col items-center text-center gap-3 py-6">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
            <p className="text-xs text-muted-foreground">Processing your requestâ€¦</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-500">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" clipRule="evenodd" />
              </svg>
              <p className="font-medium">Unsubscribe successful</p>
            </div>
            <p className="text-xs text-muted-foreground">{message}</p>
            {/* <p className="text-xs text-muted-foreground">If this was a mistake, you can re-subscribe from your account settings.</p> */}
            <div className="pt-2">
              <Link to="/auth/login" className="inline-flex items-center justify-center px-3 py-2 rounded-md bg-primary bg-teams-icon-hover text-sm hover:opacity-90">
                Go to Login
              </Link>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-red-500">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5v6h-2V7h2Zm0 8v2h-2v-2h2Z" clipRule="evenodd" />
              </svg>
              <p className="font-medium">Unable to unsubscribe</p>
            </div>
            <p className="text-xs text-muted-foreground">{message || "We couldn't verify your token or process the request."}</p>
            <div className="pt-2">
              <a href="mailto:support@saleslife.ai" className="text-xs text-primary hover:underline">Contact support</a>
            </div>
          </div>
        )}

        {status === "idle" && (
          <p className="text-xs text-muted-foreground">Preparing unsubscribeâ€¦</p>
        )}
      </div>
    </div>
  );
};

export default Unsubscribe;


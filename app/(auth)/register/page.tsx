import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import AuthSplitCard from "@/components/auth/AuthSplitCard";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#f3ede3", color: "#9c4a2f" }}
        >
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
      }
    >
      <AuthSplitCard initialMode="register" />
    </Suspense>
  );
}

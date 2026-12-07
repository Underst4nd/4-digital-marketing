import Link from "next/link";
import { PasswordResetRequestForm } from "@/components/admin/PasswordResetRequestForm";

export default function ForgotPasswordPage() {
  return (
    <div className="admin-theme flex min-h-screen flex-col items-center justify-center bg-transparent px-4 py-12">
      <PasswordResetRequestForm />
      <Link
        href="/admin/login"
        className="mt-6 text-[13px] font-medium text-slate-500 hover:text-indigo-600"
      >
        Back to Admin login
      </Link>
    </div>
  );
}

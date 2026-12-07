import Link from "next/link";
import { PasswordResetForm } from "@/components/admin/PasswordResetForm";

export default function ResetPasswordPage() {
  return (
    <div className="admin-theme flex min-h-screen flex-col items-center justify-center bg-transparent px-4 py-12">
      <PasswordResetForm />
      <Link
        href="/admin/login"
        className="mt-6 text-[13px] font-medium text-slate-500 hover:text-indigo-600"
      >
        Back to Admin login
      </Link>
    </div>
  );
}

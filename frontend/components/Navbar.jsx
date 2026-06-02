"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("token");

    localStorage.removeItem("user");

    router.push("/login");
  };

  return (
    <div className="bg-white shadow-md p-4 flex justify-between items-center">
      <div className="flex gap-5">
        <Link
          href="/dashboard"
          className="font-semibold"
        >
          Dashboard
        </Link>

        <Link href="/consultation">
           Consultation
        </Link>

        <Link href="/calculator">
          Calculator
        </Link>

        <Link
          href="/create-report"
          className="font-semibold"
        >
          Buat Laporan
        </Link>
      </div>

      <button
        onClick={logout}
        className="bg-red-500 text-white px-4 py-2 rounded-lg"
      >
        Logout
      </button>
    </div>
  );
}
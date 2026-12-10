"use client";

import React from "react";
import Link from "next/link";
import { useAdminSession } from "@/lib/admin-session";

export default function AdminFilesPage() {
  const { overview } = useAdminSession();
  const files = overview?.files.items ?? [];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">Files</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5a50]">
          These are the checked office routes the desk is allowed to speak from.
        </p>
      </header>
      <ul className="divide-y divide-[#dccfb2] border-t border-[#dccfb2]">
        {files.map((file) => (
          <li key={file.service_id} className="py-8">
            <Link href={`/admin/files/${file.service_id}`} className="block">
              <p className="text-xl font-semibold text-[#132c26]">{file.title}</p>
              <p className="mt-2 text-base leading-7 text-[#3d5a50]">
                {file.category} · last checked {file.last_verified} · {file.step_count} steps
              </p>
              <p className="mt-3 max-w-[46rem] text-base leading-8 text-[#3d5a50]">{file.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";

export default function HomePage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  const createAlbum = () => {
    setCreating(true);
    const albumId = uuidv4().slice(0, 8);
    router.push(`/manage/${albumId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            照片分享
          </h1>
          <p className="text-lg text-slate-600">
            创建相册 · 上传照片 · 生成动态二维码分享
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-slate-800">开始创建你的相册</h2>
            <p className="text-sm text-slate-500">
              每个相册都有独立链接和二维码，内容可随时更新
            </p>
          </div>

          <button
            onClick={createAlbum}
            disabled={creating}
            className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-[0.98]"
          >
            {creating ? "创建中..." : "创建新相册"}
          </button>
        </div>

        <p className="text-xs text-slate-400">
          免费使用 · 支持手机上传 · 扫码即可查看
        </p>
      </div>
    </div>
  );
}
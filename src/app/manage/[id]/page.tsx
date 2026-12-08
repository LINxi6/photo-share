"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

function ManageContent() {
  const params = useParams();
  const router = useRouter();
  const albumId = params.id as string;

  const [title, setTitle] = useState("我的相册");
  const [editingTitle, setEditingTitle] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(window.location.origin + "/a/" + albumId);
    fetch(`/api/album/${albumId}?manage=1`)
      .then((r) => r.json())
      .then((data) => {
        if (data.album?.title) setTitle(data.album.title);
      });
  }, [albumId]);

  const saveTitle = async () => {
    await fetch(`/api/album/${albumId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setEditingTitle(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">相册已创建</h1>
          <p className="text-slate-500 text-sm">分享下方二维码或链接即可</p>
        </div>

        <div>
          <label className="text-sm text-slate-600 mb-1 block">相册名称</label>
          {editingTitle ? (
            <div className="flex gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                autoFocus
              />
              <button
                onClick={saveTitle}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"
              >
                保存
              </button>
            </div>
          ) : (
            <div
              className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg cursor-pointer"
              onClick={() => setEditingTitle(true)}
            >
              <span className="font-medium">{title}</span>
              <span className="text-xs text-slate-400">点击修改</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center space-y-3">
          <div className="p-4 bg-white border border-slate-200 rounded-xl">
            {shareUrl && <QRCodeSVG value={shareUrl} size={180} level="M" />}
          </div>
          <p className="text-xs text-slate-400 break-all text-center px-4">
            {shareUrl}
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href={`/a/${albumId}`}
            className="block w-full py-3 text-center bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition font-medium"
          >
            进入相册（可上传照片）
          </Link>
          <button
            onClick={() => {
              navigator.clipboard.writeText(shareUrl);
              alert("链接已复制到剪贴板");
            }}
            className="w-full py-3 border border-slate-300 rounded-xl hover:bg-slate-50 transition text-slate-700"
          >
            复制分享链接
          </button>
          <button
            onClick={() => router.push("/")}
            className="w-full py-2 text-sm text-slate-500 hover:text-slate-700"
          >
            返回首页创建新相册
          </button>
        </div>

        <p className="text-xs text-center text-slate-400">
          提示：任何人扫码后都可以上传照片到这个相册
        </p>
      </div>
    </div>
  );
}

export default function ManagePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">加载中...</div>}>
      <ManageContent />
    </Suspense>
  );
}
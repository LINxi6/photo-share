"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";

interface Photo {
  id: string;
  url: string;
  width: number;
  height: number;
}

interface Stats {
  total: number;
  byCountry: Record<string, number>;
  byCity: Record<string, number>;
}

function AlbumContent() {
  const params = useParams();
  const albumId = params.id as string;

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [title, setTitle] = useState("我的相册");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/a/${albumId}`
      : "";

  const fetchAlbum = async () => {
    try {
      const res = await fetch(`/api/album/${albumId}`);
      const data = await res.json();
      setPhotos(data.photos || []);
      setTitle(data.album?.title || "我的相册");
      setStats(data.stats || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbum();
  }, [albumId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("albumId", albumId);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          alert("上传失败: " + (err.error || "未知错误"));
        }
      }
      await fetchAlbum();
    } catch (err) {
      alert("上传出错，请重试");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (publicId: string) => {
    if (!confirm("确定要删除这张照片吗？")) return;

    setDeleting(publicId);
    try {
      const res = await fetch("/api/photo", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert("删除失败: " + (err.error || "未知错误"));
      } else {
        setPhotos((prev) => prev.filter((p) => p.id !== publicId));
      }
    } catch (err) {
      alert("删除出错，请重试");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {photos.length} 张照片
              {stats && stats.total > 0 && ` · 已扫描 ${stats.total} 次`}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowQR(true)}
              className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
            >
              二维码
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 disabled:bg-emerald-300 transition"
            >
              {uploading ? "上传中..." : "上传照片"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {photos.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📷</div>
            <h2 className="text-xl font-medium text-slate-700 mb-2">
              还没有照片
            </h2>
            <p className="text-slate-500 mb-6">点击上方「上传照片」开始添加吧</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition"
            >
              上传第一张照片
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="aspect-square relative overflow-hidden rounded-xl bg-slate-100 group"
              >
                <img
                  src={photo.url}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                  loading="lazy"
                  onClick={() => setLightbox(photo.url)}
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(photo.id);
                  }}
                  disabled={deleting === photo.id}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/60 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-sm"
                  title="删除照片"
                >
                  {deleting === photo.id ? "..." : "×"}
                </button>
              </div>
            ))}
          </div>
        )}

        {stats && stats.total > 0 && (
          <div className="mt-12 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">扫描统计</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-slate-900">
                  {stats.total}
                </div>
                <div className="text-sm text-slate-500">总扫描次数</div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">
                  按国家/地区
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {Object.entries(stats.byCountry)
                    .sort((a, b) => b[1] - a[1])
                    .map(([country, count]) => (
                      <div
                        key={country}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-slate-600">{country}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">
                  按城市
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {Object.entries(stats.byCity)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 8)
                    .map(([city, count]) => (
                      <div key={city} className="flex justify-between text-sm">
                        <span className="text-slate-600">{city}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showQR && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowQR(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 max-w-sm w-full text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">扫描二维码查看相册</h3>
            <div className="flex justify-center mb-4">
              <QRCodeSVG value={shareUrl} size={200} level="M" />
            </div>
            <p className="text-sm text-slate-500 break-all mb-4">{shareUrl}</p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                alert("链接已复制");
              }}
              className="w-full py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              复制链接
            </button>
          </div>
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt=""
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
}

export default function AlbumPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">加载中...</div>}>
      <AlbumContent />
    </Suspense>
  );
}
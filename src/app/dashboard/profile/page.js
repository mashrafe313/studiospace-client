"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, ImageUp, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth } from "@/context/AuthContext";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB original upload
const AVATAR_SIZE = 512; // stored avatar is center-cropped to 512×512

// Direct image upload: read the chosen file in the browser, center-crop and
// compress it, upload it to imgbb, and save the hosted URL as the profile
// image — no image URL needed. Falls back to an inline data URL when no
// imgbb key is configured.
async function uploadToImgbb(dataUrl) {
  const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!key) return dataUrl;
  const body = new FormData();
  body.append("image", dataUrl.split(",")[1]);
  body.append("name", `studiospace-profile-${Date.now()}`);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  });
  const data = await res.json();
  if (!data.success) throw new Error("Photo upload to imgbb failed — please try again");
  return data.data.display_url || data.data.url;
}
function fileToAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image"));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          AVATAR_SIZE,
          AVATAR_SIZE
        );
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
    }
  }, [user]);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG, PNG, WebP…)");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("Image is too large — please pick one under 8 MB");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      const hostedUrl = await uploadToImgbb(dataUrl);
      setImage(hostedUrl);
      toast.success("Photo uploaded — hit Save changes to apply it");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), image });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  const preview =
    image || `https://i.pravatar.cc/150?u=${encodeURIComponent(user?.email || "studiospace")}`;
  const dirty = name.trim() !== (user?.name || "") || image !== (user?.image || "");

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link href="/dashboard" className="btn btn-ghost btn-sm gap-2 -ml-3">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
      <h1 className="text-3xl md:text-4xl font-bold mt-3">Update Profile</h1>
      <p className="opacity-70 mt-2">
        Change your display name and profile photo. Upload a photo directly from your
        device — it is cropped and compressed automatically.
      </p>

      <form
        onSubmit={handleSubmit}
        className="card bg-base-100 border border-base-300 shadow p-6 md:p-8 mt-8"
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative shrink-0">
            <div className="avatar">
              <div className="w-32 rounded-full ring ring-primary ring-offset-4 ring-offset-base-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt={name || "Profile photo"} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-primary btn-circle btn-sm absolute bottom-1 right-1 shadow"
              aria-label="Upload a new profile photo"
              title="Upload a new profile photo"
            >
              <Camera size={16} />
            </button>
          </div>

          <div
            className={`flex-1 w-full rounded-2xl border-2 border-dashed p-5 text-center transition ${
              dragging ? "border-primary bg-primary/5" : "border-base-300"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
          >
            <ImageUp className="mx-auto text-primary" size={28} />
            <p className="font-semibold mt-2">Drag &amp; drop your photo here</p>
            <p className="text-sm opacity-70 mt-1">or</p>
            <button
              type="button"
              className="btn btn-outline btn-primary btn-sm mt-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="loading loading-spinner loading-xs" /> Uploading photo…
                </>
              ) : (
                "Choose image from device"
              )}
            </button>
            <p className="text-xs opacity-60 mt-3">JPG, PNG or WebP · up to 8 MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>

        {image && (
          <button
            type="button"
            className="btn btn-ghost btn-sm text-error gap-2 mt-4 self-start"
            onClick={() => setImage("")}
          >
            <Trash2 size={15} /> Remove photo
          </button>
        )}

        <div className="grid gap-5 mt-6">
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Full name</span>
            <input
              type="text"
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Email</span>
            <input
              type="email"
              className="input input-bordered w-full opacity-70"
              value={user?.email || ""}
              disabled
              readOnly
            />
            <span className="text-xs opacity-60 mt-2">
              Email is your sign-in identity and cannot be changed here.
            </span>
          </label>
        </div>

        <div className="flex flex-wrap gap-3 mt-8">
          <button type="submit" className="btn btn-primary gap-2" disabled={saving || uploading || !dirty}>
            {saving ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving…" : "Save changes"}
          </button>
          <Link href="/dashboard" className="btn btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <PrivateRoute>
      <ProfileForm />
    </PrivateRoute>
  );
}

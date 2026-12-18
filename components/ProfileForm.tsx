"use client";

import { Camera, Check, PartyPopper, Save, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { avatarColors } from "@/data/constants";
import { ActionError, errorMessage } from "@/lib/errors";
import { useApp, type ProfileInput } from "@/lib/store";
import { cn, firstName, formatDate } from "@/lib/utils";
import { PageHeader } from "./PageHeader";
import { Avatar } from "./ui/Avatar";
import { Button, ButtonLink } from "./ui/Button";
import { TextArea, TextField } from "./ui/Field";
import { Spinner } from "./ui/States";
import { TagInput } from "./ui/TagInput";
import { useToast } from "./ui/Toast";

const BIO_MAX = 280;

/** Shrinks an uploaded image to a small square JPEG data URL so it stays small in browser storage. */
function resizeImage(file: File, size = 192): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

export function ProfileForm() {
  const { currentUser, updateProfile } = useApp();
  const params = useSearchParams();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ProfileInput>(() => ({
    name: currentUser?.name ?? "",
    bio: currentUser?.bio ?? "",
    location: currentUser?.location ?? "",
    offers: currentUser?.offers ?? [],
    wantsToLearn: currentUser?.wantsToLearn ?? [],
    photo: currentUser?.photo,
    avatarColor: currentUser?.avatarColor ?? avatarColors[0]!,
  }));
  const [nameError, setNameError] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const set = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      return;
    }
    try {
      set("photo", await resizeImage(file));
      setPhotoError(undefined);
    } catch {
      setPhotoError("That image couldn't be loaded. Try another one.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setNameError("Please enter your full name.");
      return;
    }
    setNameError(undefined);
    setSaving(true);
    try {
      await updateProfile({ ...form, name: form.name.trim(), bio: form.bio.trim(), location: form.location.trim() });
      toast("Profile saved.");
    } catch (error) {
      if (error instanceof ActionError && error.fields.name) setNameError(error.fields.name);
      if (error instanceof ActionError && error.fields.photo) setPhotoError(error.fields.photo);
      toast(errorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {params.get("welcome") === "1" && (
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-5 sm:flex-row sm:items-center">
          <PartyPopper className="size-6 shrink-0 text-emerald-600" />
          <div className="flex-1">
            <p className="font-semibold">Welcome to Skills Swap, {firstName(currentUser.name)}!</p>
            <p className="text-sm text-slate-600">Tell people a little about yourself, then share your first skill.</p>
          </div>
          <ButtonLink href="/add-skill" size="sm">Share a skill</ButtonLink>
        </div>
      )}

      <PageHeader title="My Profile" description="This is what other members see on your skills." />

      <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_300px]" noValidate>
        <div className="space-y-6 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar user={{ ...form, name: form.name || currentUser.name }} size="xl" className="ring-4 ring-primary-50" />
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
                  <Camera className="size-4" /> {form.photo ? "Change photo" : "Upload photo"}
                </Button>
                {form.photo && (
                  <Button size="sm" variant="dangerGhost" onClick={() => set("photo", undefined)}>
                    <Trash2 className="size-4" /> Remove
                  </Button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
              </div>
              {photoError && <p className="text-sm text-red-600">{photoError}</p>}
              {!form.photo && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">Or pick a colour:</span>
                  {avatarColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => set("avatarColor", c)}
                      className={cn("flex size-6 items-center justify-center rounded-full transition hover:scale-110", form.avatarColor === c && "ring-2 ring-offset-2")}
                      style={{ backgroundColor: c, ["--tw-ring-color" as string]: c }}
                      aria-label={`Avatar colour ${c}`}
                      aria-pressed={form.avatarColor === c}
                    >
                      {form.avatarColor === c && <Check className="size-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Full name" value={form.name} onChange={(e) => set("name", e.target.value)} error={nameError} autoComplete="name" />
            <TextField label="Location" placeholder="e.g. Kigali, Rwanda" value={form.location} onChange={(e) => set("location", e.target.value)} />
          </div>
          <TextArea
            label="Short biography"
            placeholder="What do you do, what are you passionate about, and how do you like to learn?"
            value={form.bio}
            maxLength={BIO_MAX}
            onChange={(e) => set("bio", e.target.value)}
            hint={`${form.bio.length} / ${BIO_MAX}`}
            rows={4}
          />
          <TagInput
            label="Skills I can offer"
            value={form.offers}
            onChange={(v) => set("offers", v)}
            placeholder="Type a skill and press Enter"
            hint="These are suggested when you request an exchange."
          />
          <TagInput
            label="Skills I want to learn"
            value={form.wantsToLearn}
            onChange={(v) => set("wantsToLearn", v)}
            placeholder="Type a skill and press Enter"
          />

          <div className="flex justify-end border-t border-line pt-6">
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? <Spinner className="size-4" /> : <Save className="size-4" />}
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-6 shadow-card">
          <p className="text-xs font-medium tracking-wide text-muted uppercase">Account</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="font-medium break-all">{currentUser.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Member since</dt>
              <dd className="font-medium">{formatDate(currentUser.joinedAt)}</dd>
            </div>
          </dl>
          <p className="mt-5 rounded-lg bg-canvas p-3 text-xs text-muted">
            Demo mode: your data is saved only in this browser. Other members never see your email.
          </p>
        </aside>
      </form>
    </>
  );
}

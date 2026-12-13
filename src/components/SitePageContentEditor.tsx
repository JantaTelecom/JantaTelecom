"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { ImagePlus, LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import type { JsonObject, JsonValue, SitePageContentBySlug, SitePageSlug } from "@/lib/site-page-defaults";

const PAGE_LABELS: Record<SitePageSlug, string> = {
  process: "Process",
  about: "About",
  contact: "Contact",
};

function humanize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function cloneAsEmpty(value: JsonValue): JsonValue {
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (value === null) return null;
  if (Array.isArray(value)) return [];
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, cloneAsEmpty(child)])
  );
}

function updateAtPath(value: JsonValue, path: Array<string | number>, next: JsonValue): JsonValue {
  if (path.length === 0) return next;
  const [segment, ...rest] = path;
  if (Array.isArray(value) && typeof segment === "number") {
    return value.map((child, index) => index === segment ? updateAtPath(child, rest, next) : child);
  }
  if (value !== null && typeof value === "object" && !Array.isArray(value) && typeof segment === "string") {
    const updated: JsonObject = { ...value };
    updated[segment] = updateAtPath(updated[segment] ?? null, rest, next);
    return updated;
  }
  return value;
}

async function uploadPageImage(file: File, altText: string): Promise<string> {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("kind", "IMAGE");
  formData.set("altText", altText);
  const response = await fetch("/api/admin/media", { method: "POST", body: formData });
  const result = await response.json() as { media?: { url?: string }; error?: string };
  if (!response.ok || !result.media?.url) {
    throw new Error(result.error || "Image upload failed.");
  }
  return result.media.url;
}

export function SitePageContentEditor({
  slug,
  content,
  owner,
  onSaved,
  onImageUploaded,
}: {
  slug: SitePageSlug;
  content: SitePageContentBySlug[SitePageSlug];
  owner: boolean;
  onSaved: (slug: SitePageSlug, content: JsonObject) => Promise<SitePageContentBySlug[SitePageSlug]>;
  onImageUploaded?: () => void;
}) {
  const [draft, setDraft] = useState<JsonObject>(content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastContent, setLastContent] = useState(content);
  if (!dirty && content !== lastContent) {
    setLastContent(content);
    setDraft(content);
  }

  function update(path: Array<string | number>, value: JsonValue) {
    setDraft((current) => updateAtPath(current, path, value) as JsonObject);
    setSaved(false);
    setDirty(true);
  }

  async function handleUpload(path: Array<string | number>, file: File, altText: string) {
    setError(null);
    try {
      const url = await uploadPageImage(file, altText);
      update(path, url);
      onImageUploaded?.();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Image upload failed.");
    }
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const savedContent = await onSaved(slug, draft);
      setDraft(savedContent);
      setLastContent(savedContent);
      setSaved(true);
      setDirty(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save page content.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--jt-green)]">Website page content</p>
          <h2 className="mt-1 text-2xl font-black">Manage {PAGE_LABELS[slug]} page</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--jt-muted)]">
            Edit the live page copy, actions, lists, and images. Changes publish as soon as they are saved.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={!owner || saving}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving…" : "Save page"}
        </button>
      </div>

      {!owner && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          Only an owner can edit website page content.
        </p>
      )}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
      {saved && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Page content saved and published.</p>}

      <div className="space-y-3">
        {Object.entries(draft).map(([key, value]) => (
          <JsonField
            key={key}
            name={key}
            value={value}
            path={[key]}
            imageContext={/image|photo|picture/i.test(key)}
            disabled={!owner || saving}
            onChange={update}
            onUpload={handleUpload}
          />
        ))}
      </div>
    </section>
  );
}

function JsonField({
  name,
  value,
  path,
  imageContext,
  disabled,
  onChange,
  onUpload,
}: {
  name: string;
  value: JsonValue;
  path: Array<string | number>;
  imageContext: boolean;
  disabled: boolean;
  onChange: (path: Array<string | number>, value: JsonValue) => void;
  onUpload: (path: Array<string | number>, file: File, altText: string) => Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const normalizedName = name.toLowerCase().replace(/[\s_-]+/g, "");
  const isImageUrl =
    /^(image|photo|picture|banner)(url|src|source)?$/.test(normalizedName) ||
    (imageContext && /^(url|src|source)$/.test(normalizedName));

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const altText = name === "url" ? "Website page image" : humanize(name);
    try {
      await onUpload(path, file, altText);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  if (Array.isArray(value)) {
    const template = value[0] ?? {};
    return (
      <details open={path.length < 2} className="rounded-2xl border border-[var(--jt-line)] bg-white">
        <summary className="cursor-pointer px-4 py-3 text-sm font-black text-[var(--jt-green-dark)]">
          {humanize(name)} <span className="ml-1 text-xs font-semibold text-[var(--jt-muted)]">({value.length})</span>
        </summary>
        <div className="space-y-3 border-t border-[var(--jt-line)] p-3 sm:p-4">
          {value.map((item, index) => (
            <div key={`${path.join(".")}-${index}`} className="rounded-xl border border-[var(--jt-line)] bg-[var(--jt-surface)] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-black text-[var(--jt-muted)]">{humanize(name)} {index + 1}</p>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  aria-label={`Delete ${humanize(name)} item ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <JsonField
                name={`${name} ${index + 1}`}
                value={item}
                path={[...path, index]}
                imageContext={imageContext || /image|photo|picture/i.test(name)}
                disabled={disabled}
                onChange={onChange}
                onUpload={onUpload}
              />
            </div>
          ))}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(path, [...value, cloneAsEmpty(template)])}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--jt-line)] bg-white px-4 text-sm font-bold text-[var(--jt-green)] hover:border-[var(--jt-green)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add {humanize(name).replace(/s$/, "")}
          </button>
        </div>
      </details>
    );
  }

  if (value !== null && typeof value === "object") {
    return (
      <details open={path.length < 2} className="rounded-xl border border-[var(--jt-line)] bg-white">
        <summary className="cursor-pointer px-3 py-2.5 text-sm font-black text-[var(--jt-green-dark)]">
          {humanize(name)}
        </summary>
        <div className="space-y-3 border-t border-[var(--jt-line)] p-3">
          {Object.entries(value).map(([key, child]) => (
            <JsonField
              key={key}
              name={key}
              value={child}
              path={[...path, key]}
              imageContext={imageContext || /image|photo|picture/i.test(name)}
              disabled={disabled}
              onChange={onChange}
              onUpload={onUpload}
            />
          ))}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const key = newFieldName.trim();
              if (!key || key in value) return;
              onChange(path, { ...value, [key]: "" });
              setNewFieldName("");
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              value={newFieldName}
              onChange={(event) => setNewFieldName(event.target.value)}
              disabled={disabled}
              aria-label={`New field name for ${humanize(name)}`}
              placeholder="New field name"
              className="min-h-10 min-w-0 flex-1 rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm"
            />
            <button
              type="submit"
              disabled={disabled || !newFieldName.trim()}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--jt-line)] bg-white px-4 text-xs font-bold text-[var(--jt-green)] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add field
            </button>
          </form>
        </div>
      </details>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(8rem,0.28fr)_minmax(0,1fr)] sm:items-start">
      <label className="pt-2 text-xs font-bold text-[var(--jt-muted)]">{humanize(name)}</label>
      {typeof value === "boolean" ? (
        <input
          type="checkbox"
          checked={value}
          disabled={disabled}
          onChange={(event) => onChange(path, event.target.checked)}
          className="mt-2 h-4 w-4 accent-[var(--jt-green)]"
          aria-label={humanize(name)}
        />
      ) : typeof value === "number" ? (
        <input
          type="number"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(path, Number(event.target.value))}
          className="min-h-10 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm"
        />
      ) : (
        <div className="space-y-2">
          <textarea
            rows={typeof value === "string" && value.length > 100 ? 4 : 2}
            value={typeof value === "string" ? value : ""}
            disabled={disabled}
            onChange={(event) => onChange(path, event.target.value)}
            className="w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 py-2 text-sm leading-5"
          />
          {isImageUrl && (
            <div className="flex flex-wrap items-center gap-3">
              {typeof value === "string" && value && (
                <Image
                  src={value}
                  alt=""
                  width={112}
                  height={72}
                  unoptimized
                  className="h-16 w-28 rounded-lg border border-[var(--jt-line)] object-cover"
                />
              )}
              <label className={"inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--jt-line)] bg-white px-4 text-xs font-bold text-[var(--jt-green)] " + (disabled ? "pointer-events-none opacity-50" : "")}>
                {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                {uploading ? "Uploading…" : "Upload image"}
                <input type="file" accept="image/*" disabled={disabled || uploading} onChange={(event) => void handleFileChange(event)} className="sr-only" />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

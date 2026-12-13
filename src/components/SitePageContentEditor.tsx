"use client";

import Image from "next/image";
import { useMemo, useState, type ChangeEvent } from "react";
import { ChevronDown, ExternalLink, Image as ImageIcon, ImagePlus, LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import { Badge, Button, EmptyState, PageHeader, TextArea, TextInput, Toggle } from "@/components/AdminUi";
import type { JsonObject, JsonValue, SitePageContentBySlug, SitePageSlug } from "@/lib/site-page-defaults";

const PAGE_ROUTES: Record<SitePageSlug, string> = {
  process: "/process",
  about: "/about",
  contact: "/contact",
};

function humanize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function singular(value: string): string {
  const label = humanize(value);
  if (/ies$/i.test(label)) return label.slice(0, -3) + "y";
  if (/s$/i.test(label)) return label.slice(0, -1);
  return label;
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

function summarizeValue(value: JsonValue): string {
  if (Array.isArray(value)) {
    return value.length === 1 ? "1 item" : value.length + " items";
  }
  if (value !== null && typeof value === "object") {
    const count = Object.keys(value).length;
    return count === 1 ? "1 field" : count + " fields";
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "Empty";
    return trimmed.length > 120 ? trimmed.slice(0, 120) + "…" : trimmed;
  }
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  if (typeof value === "number") return String(value);
  return "No content";
}

interface ImageEntry {
  path: Array<string | number>;
  label: string;
  url: string;
  altPath?: Array<string | number>;
  alt: string;
}

function collectImageEntries(value: JsonValue, path: Array<string | number>, label: string, entries: ImageEntry[]) {
  if (Array.isArray(value)) {
    value.forEach((child, index) => {
      collectImageEntries(child, [...path, index], label ? label + " " + (index + 1) : "Image " + (index + 1), entries);
    });
    return;
  }
  if (value === null || typeof value !== "object") return;
  const object = value as JsonObject;
  if (typeof object.url === "string") {
    entries.push({
      path: [...path, "url"],
      label: label || "Image",
      url: object.url,
      altPath: typeof object.alt === "string" ? [...path, "alt"] : undefined,
      alt: typeof object.alt === "string" ? object.alt : "",
    });
    return;
  }
  for (const [key, child] of Object.entries(object)) {
    collectImageEntries(child, [...path, key], label ? label + " · " + humanize(key) : humanize(key), entries);
  }
}

export function SitePageContentEditor({
  slug,
  content,
  owner,
  onSaved,
  onImageUploaded,
  sections,
  imagesOnly = false,
  title,
  description,
}: {
  slug: SitePageSlug;
  content: SitePageContentBySlug[SitePageSlug];
  owner: boolean;
  onSaved: (slug: SitePageSlug, content: JsonObject) => Promise<SitePageContentBySlug[SitePageSlug]>;
  onImageUploaded?: () => void;
  sections: string[];
  imagesOnly?: boolean;
  title: string;
  description: string;
}) {
  const [draft, setDraft] = useState<JsonObject>(content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastContent, setLastContent] = useState(content);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [uploadingPath, setUploadingPath] = useState<string | null>(null);

  if (!dirty && content !== lastContent) {
    setLastContent(content);
    setDraft(content);
  }

  const imageEntries = useMemo(() => {
    if (!imagesOnly) return [];
    const entries: ImageEntry[] = [];
    collectImageEntries(draft, [], "", entries);
    return entries;
  }, [draft, imagesOnly]);

  function update(path: Array<string | number>, value: JsonValue) {
    setDraft((current) => updateAtPath(current, path, value) as JsonObject);
    setSaved(false);
    setDirty(true);
  }

  async function handleUpload(path: Array<string | number>, file: File, altText: string) {
    setError(null);
    const key = path.join(".");
    setUploadingPath(key);
    try {
      const url = await uploadPageImage(file, altText);
      update(path, url);
      onImageUploaded?.();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Image upload failed.");
    } finally {
      setUploadingPath(null);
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
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {dirty ? <Badge tone="warning">Unsaved changes</Badge> : null}
            {saved && !dirty ? <Badge tone="success">Saved</Badge> : null}
            <a
              href={PAGE_ROUTES[slug]}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--admin-line-strong)] bg-white px-3.5 text-sm font-medium text-[var(--admin-ink)] transition-colors hover:bg-slate-50"
            >
              View page
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Button variant="primary" onClick={() => void handleSave()} disabled={!owner || saving}>
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      />

      {!owner ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          Only an owner account can edit website page content.
        </p>
      ) : null}
      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p> : null}

      {imagesOnly ? (
        <ImageList
          entries={imageEntries}
          disabled={!owner || saving}
          uploadingPath={uploadingPath}
          onUrlChange={(path, value) => update(path, value)}
          onAltChange={(path, value) => update(path, value)}
          onUpload={(path, file, alt) => void handleUpload(path, file, alt)}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white">
          {sections.filter((key) => key in draft).map((key) => {
            const open = openSections[key] ?? true;
            const value = draft[key];
            return (
              <section key={key} className="border-b border-[var(--admin-line)] last:border-b-0">
                <button
                  type="button"
                  onClick={() => setOpenSections((current) => ({ ...current, [key]: !open }))}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--admin-ink)]">{humanize(key)}</span>
                      <Badge tone="neutral">{summarizeValue(value)}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--admin-muted)]">
                      {value !== null && typeof value === "object" && !Array.isArray(value)
                        ? Object.keys(value).map(humanize).slice(0, 4).join(" · ")
                        : summarizeValue(value)}
                    </p>
                  </div>
                  <ChevronDown className={"h-4 w-4 shrink-0 text-[var(--admin-muted)] transition-transform " + (open ? "rotate-180" : "")} aria-hidden="true" />
                </button>
                {open ? (
                  <div className="border-t border-[var(--admin-line)] bg-slate-50/50 px-4 py-4 sm:px-5">
                    <JsonField
                      name={key}
                      value={value}
                      path={[key]}
                      imageContext={/image|photo|picture/i.test(key)}
                      disabled={!owner || saving}
                      showLabel={false}
                      root
                      onChange={update}
                      onUpload={handleUpload}
                      uploadingPath={uploadingPath}
                    />
                  </div>
                ) : null}
              </section>
            );
          })}
          {sections.filter((key) => key in draft).length === 0 ? (
            <EmptyState icon={ImageIcon} title="No content sections found" description="This page has no editable sections yet." />
          ) : null}
        </div>
      )}
    </section>
  );
}

function ImageList({
  entries,
  disabled,
  uploadingPath,
  onUrlChange,
  onAltChange,
  onUpload,
}: {
  entries: ImageEntry[];
  disabled: boolean;
  uploadingPath: string | null;
  onUrlChange: (path: Array<string | number>, value: string) => void;
  onAltChange: (path: Array<string | number>, value: string) => void;
  onUpload: (path: Array<string | number>, file: File, alt: string) => void;
}) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--admin-line)] bg-white">
        <EmptyState icon={ImageIcon} title="No images on this page" description="Images added to this page's content will appear here." />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white">
      {entries.map((entry, index) => {
        const key = entry.path.join(".");
        const uploading = uploadingPath === key;
        return (
          <div key={key} className="flex flex-col gap-4 border-b border-[var(--admin-line)] px-4 py-4 last:border-b-0 sm:flex-row sm:items-start sm:px-5">
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--admin-line)] bg-slate-100">
              {entry.url ? <Image src={entry.url} alt={entry.alt || entry.label} fill sizes="96px" unoptimized className="object-cover" /> : <div className="grid h-full place-items-center"><ImageIcon className="h-5 w-5 text-slate-400" aria-hidden="true" /></div>}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-medium text-[var(--admin-ink)]">{entry.label || "Image " + (index + 1)}</p>
              <TextInput
                value={entry.url}
                disabled={disabled}
                aria-label={"Image URL for " + (entry.label || "image " + (index + 1))}
                placeholder="Image URL"
                onChange={(event) => onUrlChange(entry.path, event.target.value)}
              />
              {entry.altPath ? (
                <TextInput
                  value={entry.alt}
                  disabled={disabled}
                  aria-label={"Alt text for " + (entry.label || "image " + (index + 1))}
                  placeholder="Alt text"
                  onChange={(event) => onAltChange(entry.altPath as Array<string | number>, event.target.value)}
                />
              ) : null}
            </div>
            <label
              className={"inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--admin-line-strong)] bg-white px-3 text-xs font-medium text-[var(--admin-ink)] transition-colors hover:bg-slate-50 " + (disabled || uploading ? "pointer-events-none opacity-50" : "cursor-pointer")}
            >
              {uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />}
              {uploading ? "Uploading…" : "Replace image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={disabled || uploading}
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onUpload(entry.path, file, entry.alt || entry.label || "Website page image");
                  event.target.value = "";
                }}
              />
            </label>
          </div>
        );
      })}
    </div>
  );
}

function JsonField({
  name,
  value,
  path,
  imageContext,
  disabled,
  showLabel = true,
  root = false,
  onChange,
  onUpload,
  uploadingPath,
}: {
  name: string;
  value: JsonValue;
  path: Array<string | number>;
  imageContext: boolean;
  disabled: boolean;
  showLabel?: boolean;
  root?: boolean;
  onChange: (path: Array<string | number>, value: JsonValue) => void;
  onUpload: (path: Array<string | number>, file: File, alt: string) => Promise<void>;
  uploadingPath: string | null;
}) {
  const [newFieldName, setNewFieldName] = useState("");
  const normalizedName = name.toLowerCase().replace(/[\s_-]+/g, "");
  const isImageUrl =
    /^(image|photo|picture|banner)(url|src|source)?$/.test(normalizedName) ||
    (imageContext && /^(url|src|source)$/.test(normalizedName));

  if (Array.isArray(value)) {
    const template = value[0] ?? "";
    return (
      <div className="space-y-3">
        {showLabel ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--admin-muted)]">{humanize(name)}</span>
            <Badge tone="neutral">{value.length}</Badge>
          </div>
        ) : null}
        {value.map((item, index) => (
          <div key={path.join(".") + "-" + index} className="rounded-lg border border-[var(--admin-line)] bg-white p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--admin-muted)]">{singular(name)} {index + 1}</p>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
              </Button>
            </div>
            <JsonField
              name={singular(name) + " " + (index + 1)}
              value={item}
              path={[...path, index]}
              imageContext={imageContext || /image|photo|picture/i.test(name)}
              disabled={disabled}
              showLabel={false}
              onChange={onChange}
              onUpload={onUpload}
              uploadingPath={uploadingPath}
            />
          </div>
        ))}
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={() => onChange(path, [...value, cloneAsEmpty(template)])}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add {singular(name)}
        </Button>
      </div>
    );
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    return (
      <div className={root ? "space-y-3" : "space-y-3 rounded-lg border border-[var(--admin-line)] bg-white p-3"}>
        {showLabel && !root ? (
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--admin-muted)]">{humanize(name)}</p>
        ) : null}
        {entries.map(([key, child]) => (
          <JsonField
            key={key}
            name={key}
            value={child}
            path={[...path, key]}
            imageContext={imageContext || /image|photo|picture/i.test(name)}
            disabled={disabled}
            onChange={onChange}
            onUpload={onUpload}
            uploadingPath={uploadingPath}
          />
        ))}
        {entries.length === 0 ? <p className="text-xs text-[var(--admin-muted)]">No fields yet.</p> : null}
        <details>
          <summary className="cursor-pointer select-none text-xs font-medium text-[var(--admin-muted)] hover:text-[var(--admin-accent)]">Add field</summary>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const key = newFieldName.trim();
              if (!key || key in value) return;
              onChange(path, { ...value, [key]: "" });
              setNewFieldName("");
            }}
            className="mt-2 flex flex-col gap-2 sm:flex-row"
          >
            <TextInput
              value={newFieldName}
              disabled={disabled}
              aria-label={"New field name for " + humanize(name)}
              placeholder="New field name"
              onChange={(event) => setNewFieldName(event.target.value)}
            />
            <Button type="submit" variant="secondary" size="sm" disabled={disabled || !newFieldName.trim()}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
            </Button>
          </form>
        </details>
      </div>
    );
  }

  const label = humanize(name);
  const control = typeof value === "boolean" ? (
    <div className="flex min-h-9 items-center">
      <Toggle checked={value} disabled={disabled} label={label} onChange={(next) => onChange(path, next)} />
    </div>
  ) : typeof value === "number" ? (
    <TextInput
      type="number"
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onChange(path, Number(event.target.value))}
    />
  ) : (
    <div className="space-y-2">
      <TextArea
        rows={typeof value === "string" && value.length > 120 ? 4 : 2}
        value={typeof value === "string" ? value : ""}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => onChange(path, event.target.value)}
      />
      {isImageUrl ? (
        <div className="flex flex-wrap items-center gap-3">
          {typeof value === "string" && value ? (
            <Image
              src={value}
              alt=""
              width={112}
              height={72}
              unoptimized
              className="h-14 w-24 rounded-lg border border-[var(--admin-line)] object-cover"
            />
          ) : null}
          <label className={"inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--admin-line-strong)] bg-white px-2.5 text-xs font-medium text-[var(--admin-ink)] transition-colors hover:bg-slate-50 " + (disabled || uploadingPath === path.join(".") ? "pointer-events-none opacity-50" : "")}>
            {uploadingPath === path.join(".") ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />}
            {uploadingPath === path.join(".") ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={disabled || uploadingPath === path.join(".")}
              className="sr-only"
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void onUpload(path, file, label);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      ) : null}
    </div>
  );

  if (!showLabel) {
    return control;
  }

  return (
    <div className="grid gap-1.5 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-start sm:gap-4">
      <span className="pt-0 text-xs font-medium text-[var(--admin-muted)] sm:pt-2.5">{label}</span>
      <div className="min-w-0">{control}</div>
    </div>
  );
}

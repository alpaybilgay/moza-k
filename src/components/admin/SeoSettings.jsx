import React, { useState } from "react";
import {
  articleText, contentMetadata, contentSections, contentSlug, detailPath, normalizeSlug, seoFields, siteUrl,
} from "../../lib/contentSeo.mjs";

export function readSeoForm(kind, item = {}) {
  return {
    slug: contentSlug(kind, item) || "",
    seoTitle: item.seoTitle || "",
    seoDescription: item.seoDescription || "",
    seoImage: item.seoImage || "",
  };
}

const fieldStyle = "w-full rounded-lg border border-stone-800 bg-slate-950 px-3 py-2 text-sm text-stone-100 outline-none focus:border-amber-500";

export default function SeoSettings({ kind, form, setForm, savedSlug, ImagePicker }) {
  const [open, setOpen] = useState(false);
  const bodyText = open && kind === "blogs" && !form.excerpt ? articleText(form.content) : "";
  const requestedSlug = form.slug.trim();
  const slug = requestedSlug === savedSlug ? savedSlug
    : normalizeSlug(requestedSlug) || savedSlug || normalizeSlug(form.title);
  const path = slug && detailPath(kind, { slug });
  const meta = contentMetadata(kind, form, bodyText);
  const automatic = contentMetadata(kind, { ...form, seoTitle: "", seoDescription: "", seoImage: "" }, bodyText);
  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <details className="rounded-xl border border-stone-800 px-4 py-3"
      onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer text-sm font-bold text-[#dcb35c]">SEO ayarları</summary>
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm text-stone-300">
          SEO başlığı
          <input className={fieldStyle} maxLength={seoFields.seoTitle}
            value={form.seoTitle} onChange={update("seoTitle")} placeholder={automatic.title} />
        </label>
        <label className="grid gap-1 text-sm text-stone-300">
          Meta açıklaması
          <textarea className={fieldStyle} maxLength={seoFields.seoDescription} rows={3}
            value={form.seoDescription} onChange={update("seoDescription")} placeholder={automatic.description} />
        </label>
        <label className="grid gap-1 text-sm text-stone-300">
          URL adı (slug)
          <input className={fieldStyle} maxLength={250} value={form.slug}
            onChange={update("slug")} placeholder={savedSlug || normalizeSlug(form.title)} />
          <span className="text-xs text-stone-400">
            {savedSlug ? "URL değişirse eski bağlantı yeni adrese yönlenir. Boş bırakırsanız mevcut URL korunur."
              : "Boş bırakılırsa içerik başlığından oluşturulur."}
          </span>
        </label>
        <label className="grid gap-1 text-sm text-stone-300">
          Paylaşım görseli adresi
          <input className={fieldStyle} maxLength={seoFields.seoImage}
            value={form.seoImage} onChange={update("seoImage")} placeholder={automatic.image} />
        </label>
        <ImagePicker label="Paylaşım görseli yükle veya seç" value={form.seoImage}
          onChange={(seoImage) => setForm((current) => ({ ...current, seoImage }))} />

        <button type="button"
          className="justify-self-start text-sm text-[#dcb35c] underline"
          onClick={() => setForm((current) => ({
            ...current, slug: savedSlug || "", seoTitle: "", seoDescription: "", seoImage: "",
          }))}>
          Otomatik SEO değerlerine dön
        </button>

        <div className="grid gap-1 rounded-lg border border-stone-800 bg-slate-950 p-3 text-sm wrap-anywhere">
          <span className="text-xs text-stone-400">Google arama sonucu önizlemesi</span>
          <span className="text-emerald-300">{siteUrl + (path || contentSections[kind].path)}</span>
          <span className="text-lg text-sky-300">{meta.title}</span>
          <span className="text-stone-300">{meta.description}</span>
        </div>
      </div>
    </details>
  );
}

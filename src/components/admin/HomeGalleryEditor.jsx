import React, { useEffect, useState } from "react";

const endpoint = "/api/admin/home-gallery";
const positions = ["Ana görsel", "Sağ üst", "Sağ alt · sol", "Sağ alt · sağ"];
const control = "rounded-md border border-stone-700 px-3 py-2 text-xs font-bold text-stone-200 hover:border-amber-500 disabled:opacity-40";

export default function HomeGalleryEditor({ ImagePicker }) {
  const [images, setImages] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Galeri yüklenemedi.");
        const { images: records } = await response.json();
        setImages(records.map((image) => ({ ...image, id: crypto.randomUUID() })));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Galeri yüklenemedi.");
      });
    return () => controller.abort();
  }, []);

  const update = (transform) => {
    setImages(transform);
    setSaved(false);
    setError("");
  };

  const edit = (id, patch) =>
    update((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));

  const move = (index, target) => update((items) => {
    const next = [...items];
    const [image] = next.splice(index, 1);
    next.splice(target, 0, image);
    return next;
  });

  const save = async (event) => {
    event.preventDefault();
    if (!images || saving || images.some(({ url }) => !url)) return;
    if (new Set(images.map(({ url }) => url)).size !== images.length) {
      setError("Her konum için farklı bir görsel seçin.");
      return;
    }
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: images.map(({ url, alt }) => ({ url, alt })) }),
      });
      if (!response.ok) throw new Error("Save failed");
      setSaved(true);
    } catch {
      setError("Galeri kaydedilemedi. Medya kütüphanesinden geçerli görseller seçtiğinizden emin olun.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-4xl">
      <h2 className="mb-5 text-xl font-bold text-stone-100">Ana Sayfa Galerisi</h2>
      {error && <p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}
      {saved && <p role="status" className="mb-4 text-sm text-emerald-300">Galeri kaydedildi.</p>}
      {images === null ? (
        !error && <p className="text-stone-400">Galeri yükleniyor…</p>
      ) : (
        <form onSubmit={save}>
          <fieldset disabled={saving} className="flex flex-col gap-5">
            {images.map(({ id, url, alt }, index) => (
              <div key={id} className="flex flex-col gap-3 rounded-xl border border-stone-800 bg-slate-900 p-4">
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={control} disabled={index === 0} onClick={() => move(index, index - 1)}>Yukarı al</button>
                  <button type="button" className={control} disabled={index === images.length - 1} onClick={() => move(index, index + 1)}>Aşağı al</button>
                  {index > 0 && <button type="button" className={control} onClick={() => move(index, 0)}>Ana görsel yap</button>}
                  <button type="button" className={control} onClick={() => update((items) => items.filter((item) => item.id !== id))}>Kaldır</button>
                </div>
                <ImagePicker label={positions[index]} value={url} onChange={(nextUrl) => edit(id, { url: nextUrl })} />
                <label className="flex flex-col gap-1 text-sm text-stone-300">
                  Görsel açıklaması (alternatif metin)
                  <input type="text" value={alt} maxLength={160}
                    onChange={(event) => edit(id, { alt: event.target.value })}
                    className="rounded-md border border-stone-700 bg-slate-950 p-2 text-stone-100" />
                </label>
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              {images.length < positions.length && (
                <button type="button" className={control} onClick={() => {
                  const image = { id: crypto.randomUUID(), url: "", alt: "" };
                  update((items) => [...items, image]);
                }}>
                  Görsel ekle
                </button>
              )}
              <button type="submit" disabled={images.some(({ url }) => !url)}
                className="rounded-md bg-amber-500 px-5 py-2 text-sm font-bold text-stone-950 disabled:opacity-50">
                {saving ? "Kaydediliyor…" : "Galeriyi kaydet"}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}

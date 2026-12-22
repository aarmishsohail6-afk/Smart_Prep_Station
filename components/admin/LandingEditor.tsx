"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, CheckCircle2, Loader2, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { extractGlbCover } from "@/lib/glb-cover";
import {
  LIMITS,
  type HeroBookCfg,
  type LandingCfg,
  type ShelfBookCfg,
  type ShelfCfg,
  type TestimonialCfg,
} from "@/lib/landing-config";

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const inp = "w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-3 py-2 text-[#2a2521] text-sm placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors";
const btn = "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-[rgba(42,37,33,0.14)] bg-[#fbf8f1] text-[#2a2521] hover:bg-[#f3ede3] disabled:opacity-40 transition-colors";
const btnDark = "inline-flex items-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold py-2.5 px-5 rounded-lg text-sm transition-colors";

async function uploadAsset(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/landing/upload", { method: "POST", body: fd });
  const d = await res.json();
  if (!d.success) throw new Error(d.error || "Upload failed");
  return d.data.url;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-[#2a2521] mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-[#7b7166] mt-1">{hint}</span>}
    </label>
  );
}

function Text({ label, value, onChange, hint, area }: { label: string; value: string; onChange: (v: string) => void; hint?: string; area?: boolean }) {
  return (
    <Field label={label} hint={hint}>
      {area ? (
        <textarea className={inp + " h-24 py-2 resize-y"} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inp} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

/** Model + cover for one book. Uploading a .glb also takes its cover picture from inside the file. */
function ModelCover({ model, cover, onChange }: { model: string; cover: string; onChange: (p: { model?: string; cover?: string }) => void }) {
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const mref = useRef<HTMLInputElement>(null);
  const cref = useRef<HTMLInputElement>(null);

  async function pickModel(f?: File) {
    if (!f) return;
    setErr(""); setBusy("Uploading model…");
    try {
      const patch: { model?: string; cover?: string } = { model: await uploadAsset(f) };
      const c = await extractGlbCover(f);
      if (c) { setBusy("Uploading cover…"); patch.cover = await uploadAsset(c); }
      onChange(patch);
    } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  }
  async function pickCover(f?: File) {
    if (!f) return;
    setErr(""); setBusy("Uploading cover…");
    try { onChange({ cover: await uploadAsset(f) }); } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="w-16 h-20 rounded-lg border border-[rgba(42,37,33,0.14)] bg-[#f3ede3] overflow-hidden shrink-0 grid place-items-center text-[10px] text-[#7b7166]">
        {cover ? <img src={cover} alt="" className="w-full h-full object-cover" /> : "no cover"}
      </div>
      <div className="space-y-1.5 text-xs min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={() => mref.current?.click()} disabled={!!busy}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {model ? "Replace" : "Upload"} 3D model (.glb)
          </button>
          <button type="button" className={btn} onClick={() => cref.current?.click()} disabled={!!busy}>Cover image</button>
          {model && <button type="button" className="text-[#9c4a2f] hover:underline" onClick={() => onChange({ model: "" })}>remove model</button>}
        </div>
        <p className="text-[#7b7166] truncate max-w-[420px]">{busy || (model ? model.split("/").pop() : "No model: the standard book wears the cover image.")}</p>
        {err && <p className="text-[#9c4a2f]">{err}</p>}
        <input ref={mref} type="file" accept=".glb" hidden onChange={(e) => { pickModel(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={cref} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { pickCover(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </div>
  );
}

function Mover({ i, n, move, remove }: { i: number; n: number; move: (d: number) => void; remove: () => void }) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button type="button" className={btn + " !px-2"} disabled={i === 0} onClick={() => move(-1)} aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
      <button type="button" className={btn + " !px-2"} disabled={i === n - 1} onClick={() => move(1)} aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
      <button type="button" className={btn + " !px-2 text-[#9c4a2f]"} onClick={remove} aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
    </div>
  );
}

function moveItem<T>(list: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const c = [...list];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

const Card = ({ children }: { children: React.ReactNode }) => <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5 space-y-4">{children}</div>;
const H = ({ children, sub }: { children: React.ReactNode; sub?: string }) => (
  <div className="mb-3"><h2 className="text-[#2a2521] font-bold">{children}</h2>{sub && <p className="text-sm text-[#7b7166]">{sub}</p>}</div>
);

type Tab = "hero" | "shelves" | "testimonials";

export default function LandingEditor() {
  const [cfg, setCfg] = useState<LandingCfg | null>(null);
  const [defaults, setDefaults] = useState<LandingCfg | null>(null);
  const [custom, setCustom] = useState(false);
  const [tab, setTab] = useState<Tab>("hero");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/admin/landing").then((r) => r.json()).then((d) => {
      if (d.success) { setCfg(d.data.config); setDefaults(d.data.defaults); setCustom(d.data.custom); }
    });
    fetch("/api/products?limit=100&sort=name-asc").then((r) => r.json()).then((d) => {
      if (d.success) setSlugs(d.data.map((p: any) => p.slug));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  if (!cfg || !defaults) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" /></div>;

  const edit = (fn: (c: LandingCfg) => void) => {
    setCfg((c) => { const n = structuredClone(c!); fn(n); return n; });
    setDirty(true); setMsg(null);
  };

  async function save() {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch("/api/admin/landing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ config: cfg }) });
      const d = await res.json();
      if (!d.success) throw new Error(d.error || "Save failed");
      setCfg(d.data.config); setCustom(true); setDirty(false);
      setMsg({ ok: true, text: "Saved. The landing page shows the new layout within a minute." });
    } catch (e: any) { setMsg({ ok: false, text: e.message }); } finally { setSaving(false); }
  }

  async function reset() {
    if (!confirm("Discard all customisation and restore the original landing page?")) return;
    setSaving(true);
    try {
      const d = await (await fetch("/api/admin/landing", { method: "DELETE" })).json();
      if (d.success) { setCfg(d.data.config); setCustom(false); setDirty(false); setMsg({ ok: true, text: d.data.message }); }
    } finally { setSaving(false); }
  }

  async function loadBundles() {
    const d = await (await fetch("/api/products?isBundleDeal=true&limit=12")).json();
    if (!d.success) return;
    edit((c) => {
      c.hero.mode = "custom";
      c.hero.books = d.data.slice(0, LIMITS.heroBooks).map((p: any): HeroBookCfg => ({
        id: uid("hero"),
        title: p.name,
        slug: p.slug,
        model: p.modelUrl || (/-(bundle|subject)$/.test(p.slug) ? `/models/${p.slug}.glb` : ""),
        cover: p.media?.[0]?.url || (/-(bundle|subject)$/.test(p.slug) ? `/models/${p.slug}.jpg` : ""),
      }));
    });
  }

  const slugList = <datalist id="product-slugs">{slugs.map((s) => <option key={s} value={s} />)}</datalist>;
  const TABS: [Tab, string][] = [["hero", "Hero"], ["shelves", "Shelves"], ["testimonials", "Testimonials"]];

  return (
    <div className="space-y-6 max-w-4xl">
      {slugList}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2a2521]">Landing Page</h1>
          <p className="text-sm text-[#7b7166]">{custom ? "Showing your saved layout." : "Showing the original layout (nothing saved yet)."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/shop" target="_blank" rel="noreferrer" className={btn}><ExternalLink className="w-4 h-4" /> View page</a>
          <button type="button" className={btn} onClick={reset} disabled={saving || !custom}><RotateCcw className="w-4 h-4" /> Restore original</button>
          <button type="button" className={btnDark} onClick={save} disabled={saving || !dirty}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes</button>
        </div>
      </div>

      {msg && (
        <div className={`flex items-center gap-2 p-3 rounded-xl border text-sm ${msg.ok ? "bg-[#9c4a2f]/10 border-[#9c4a2f]/20 text-[#9c4a2f]" : "bg-red-50 border-red-200 text-red-700"}`}>
          {msg.ok && <CheckCircle2 className="w-4 h-4" />}{msg.text}
        </div>
      )}
      {dirty && !msg && <p className="text-sm text-[#9c4a2f]">You have unsaved changes.</p>}

      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === k ? "bg-[#2a2521] text-[#f3ede3]" : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:bg-[#f3ede3]"}`}>{l}</button>
        ))}
      </div>

      {tab === "hero" && (
        <div className="space-y-4">
          <Card>
            <H sub="The big heading at the top of the page.">Hero texts</H>
            <div className="grid sm:grid-cols-2 gap-3">
              <Text label="Small line above heading" value={cfg.hero.eyebrow} onChange={(v) => edit((c) => { c.hero.eyebrow = v; })} />
              <div className="grid grid-cols-2 gap-3">
                <Text label="Heading" value={cfg.hero.headline} onChange={(v) => edit((c) => { c.hero.headline = v; })} />
                <Text label="Heading (italic part)" value={cfg.hero.headlineEm} onChange={(v) => edit((c) => { c.hero.headlineEm = v; })} />
              </div>
              <Text label="Side title" value={cfg.hero.asideTitle} onChange={(v) => edit((c) => { c.hero.asideTitle = v; })} />
              <Text area label="Side paragraph" value={cfg.hero.asideText} onChange={(v) => edit((c) => { c.hero.asideText = v; })} />
            </div>
          </Card>

          <Card>
            <H sub="The row of 3D books. Visitors see only each book's name under it.">Hero books</H>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="radio" checked={cfg.hero.mode === "auto"} onChange={() => edit((c) => { c.hero.mode = "auto"; })} /> Automatic: show the current bundle products</label>
              <label className="flex items-center gap-2"><input type="radio" checked={cfg.hero.mode === "custom"} onChange={() => edit((c) => { c.hero.mode = "custom"; })} /> Custom: I choose the books</label>
            </div>
            {cfg.hero.mode === "custom" && (
              <div className="space-y-3">
                {cfg.hero.books.map((b, i) => (
                  <div key={b.id} className="rounded-xl border border-[rgba(42,37,33,0.14)] bg-[#f3ede3]/60 p-3 space-y-3">
                    <div className="flex items-end gap-3">
                      <span className="text-xs text-[#7b7166] pb-2">{i + 1}</span>
                      <div className="flex-1 grid sm:grid-cols-2 gap-3">
                        <Text label="Name shown under the book" value={b.title} onChange={(v) => edit((c) => { c.hero.books[i].title = v; })} />
                        <Field label="Opens product (slug)" hint="Leave empty to make the book not clickable.">
                          <input list="product-slugs" className={inp} value={b.slug} onChange={(e) => edit((c) => { c.hero.books[i].slug = e.target.value; })} />
                        </Field>
                      </div>
                      <Mover i={i} n={cfg.hero.books.length} move={(d) => edit((c) => { c.hero.books = moveItem(c.hero.books, i, d); })} remove={() => edit((c) => { c.hero.books.splice(i, 1); })} />
                    </div>
                    <ModelCover model={b.model} cover={b.cover} onChange={(p) => edit((c) => { Object.assign(c.hero.books[i], p); })} />
                  </div>
                ))}
                <div className="flex gap-2">
                  <button type="button" className={btn} disabled={cfg.hero.books.length >= LIMITS.heroBooks} onClick={() => edit((c) => { c.hero.books.push({ id: uid("hero"), title: "", slug: "", model: "", cover: "" }); })}><Plus className="w-4 h-4" /> Add book</button>
                  <button type="button" className={btn} onClick={loadBundles}>Fill from current bundles</button>
                </div>
                {cfg.hero.books.filter((b) => b.title && (b.model || b.cover)).length === 0 && (
                  <p className="text-xs text-[#9c4a2f]">No complete book yet (needs a name plus a model or cover): the page will use the automatic bundles until you add one.</p>
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "shelves" && (
        <div className="space-y-4">
          <Card>
            <H sub="The heading above all shelves.">Section heading</H>
            <div className="grid sm:grid-cols-3 gap-3">
              <Text label="Small line" value={cfg.shelves.eyebrow} onChange={(v) => edit((c) => { c.shelves.eyebrow = v; })} />
              <Text label="Heading" value={cfg.shelves.heading} onChange={(v) => edit((c) => { c.shelves.heading = v; })} />
              <Text label="Heading (italic part)" value={cfg.shelves.headingEm} onChange={(v) => edit((c) => { c.shelves.headingEm = v; })} />
            </div>
          </Card>

          {cfg.shelves.shelves.map((k, si) => (
            <Card key={k.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#2a2521]">Shelf {si + 1}</h3>
                <Mover i={si} n={cfg.shelves.shelves.length} move={(d) => edit((c) => { c.shelves.shelves = moveItem(c.shelves.shelves, si, d); })} remove={() => { if (confirm("Remove this whole shelf?")) edit((c) => { c.shelves.shelves.splice(si, 1); }); }} />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <Text label="Small line" value={k.eyebrow} onChange={(v) => edit((c) => { c.shelves.shelves[si].eyebrow = v; })} />
                <Text label="Title (plain part)" value={k.lead} onChange={(v) => edit((c) => { c.shelves.shelves[si].lead = v; })} />
                <Text label="Title (italic part)" value={k.tail} onChange={(v) => edit((c) => { c.shelves.shelves[si].tail = v; })} />
                <div className="sm:col-span-3"><Text label="Description" value={k.blurb} onChange={(v) => edit((c) => { c.shelves.shelves[si].blurb = v; })} /></div>
                <Text label="Link text" value={k.linkLabel} onChange={(v) => edit((c) => { c.shelves.shelves[si].linkLabel = v; })} hint="Empty = no link" />
                <Text label="Link goes to" value={k.linkHref} onChange={(v) => edit((c) => { c.shelves.shelves[si].linkHref = v; })} />
                <Text label="Hover-card small line" value={k.tipEyebrow} onChange={(v) => edit((c) => { c.shelves.shelves[si].tipEyebrow = v; })} />
                <Field label="Books open product (slug)">
                  <input list="product-slugs" className={inp} value={k.slug} onChange={(e) => edit((c) => { c.shelves.shelves[si].slug = e.target.value; })} />
                </Field>
                <Text label="Variant group" value={k.variantGroup} onChange={(v) => edit((c) => { c.shelves.shelves[si].variantGroup = v; })} hint="e.g. Subject" />
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-medium text-[#2a2521]">Books on this shelf ({k.books.length}/{LIMITS.shelfBooks})</p>
                {k.books.map((b, bi) => (
                  <div key={b.id} className="rounded-xl border border-[rgba(42,37,33,0.14)] bg-[#f3ede3]/60 p-3 space-y-3">
                    <div className="flex items-end gap-3">
                      <span className="text-xs text-[#7b7166] pb-2">{bi + 1}</span>
                      <div className="flex-1 grid sm:grid-cols-2 gap-3">
                        <Text label="Book name (hover card)" value={b.title} onChange={(v) => edit((c) => { c.shelves.shelves[si].books[bi].title = v; })} />
                        <Text label="Variant value it preselects" value={b.variantValue} onChange={(v) => edit((c) => { c.shelves.shelves[si].books[bi].variantValue = v; })} hint="e.g. Physics. Must match the product's variant option." />
                      </div>
                      <Mover i={bi} n={k.books.length} move={(d) => edit((c) => { c.shelves.shelves[si].books = moveItem(c.shelves.shelves[si].books, bi, d); })} remove={() => edit((c) => { c.shelves.shelves[si].books.splice(bi, 1); })} />
                    </div>
                    <ModelCover model={b.model} cover={b.cover} onChange={(p) => edit((c) => { Object.assign(c.shelves.shelves[si].books[bi], p); })} />
                  </div>
                ))}
                <button type="button" className={btn} disabled={k.books.length >= LIMITS.shelfBooks} onClick={() => edit((c) => { c.shelves.shelves[si].books.push({ id: uid("book"), title: "", model: "", cover: "", variantValue: "" } as ShelfBookCfg); })}><Plus className="w-4 h-4" /> Add book</button>
              </div>
            </Card>
          ))}
          <button type="button" className={btn} disabled={cfg.shelves.shelves.length >= LIMITS.shelves} onClick={() => edit((c) => {
            c.shelves.shelves.push({ id: uid("shelf"), eyebrow: "New shelf", lead: "", tail: "Shelf", blurb: "", linkLabel: "See all", linkHref: "/products", slug: "", variantGroup: "Subject", tipEyebrow: "", books: [] } as ShelfCfg);
          })}><Plus className="w-4 h-4" /> Add shelf</button>
        </div>
      )}

      {tab === "testimonials" && (
        <div className="space-y-4">
          <p className="text-sm text-[#7b7166]">Each testimonial is a full scrolling section: a book that turns while the quote lights up word by word. They appear one after another.</p>
          {cfg.testimonials.map((t, ti) => (
            <Card key={t.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#2a2521]">Testimonial {ti + 1}</h3>
                <Mover i={ti} n={cfg.testimonials.length} move={(d) => edit((c) => { c.testimonials = moveItem(c.testimonials, ti, d); })} remove={() => edit((c) => { c.testimonials.splice(ti, 1); })} />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Text label="Small line" value={t.eyebrow} onChange={(v) => edit((c) => { c.testimonials[ti].eyebrow = v; })} />
                <Text label="Name and class" value={t.author} onChange={(v) => edit((c) => { c.testimonials[ti].author = v; })} hint="Shown as “— name”" />
                <div className="sm:col-span-2"><Text area label="Quote" value={t.quote} onChange={(v) => edit((c) => { c.testimonials[ti].quote = v; })} /></div>
                <Text label="Book title (plain part)" value={t.title} onChange={(v) => edit((c) => { c.testimonials[ti].title = v; })} />
                <Text label="Book title (italic part)" value={t.titleEm} onChange={(v) => edit((c) => { c.testimonials[ti].titleEm = v; })} />
                <Text label="Line under the title" value={t.subtitle} onChange={(v) => edit((c) => { c.testimonials[ti].subtitle = v; })} />
                <Field label="Button opens product (slug)">
                  <input list="product-slugs" className={inp} value={t.slug} onChange={(e) => edit((c) => { c.testimonials[ti].slug = e.target.value; })} />
                </Field>
                <Text label="Variant group" value={t.variantGroup} onChange={(v) => edit((c) => { c.testimonials[ti].variantGroup = v; })} />
                <Text label="Variant value it preselects" value={t.variantValue} onChange={(v) => edit((c) => { c.testimonials[ti].variantValue = v; })} />
                <Text label="Button text" value={t.ctaLabel} onChange={(v) => edit((c) => { c.testimonials[ti].ctaLabel = v; })} />
                <Text label="Link text" value={t.linkLabel} onChange={(v) => edit((c) => { c.testimonials[ti].linkLabel = v; })} hint="Empty = no link" />
                <Text label="Link goes to" value={t.linkHref} onChange={(v) => edit((c) => { c.testimonials[ti].linkHref = v; })} />
              </div>
              <ModelCover model={t.model} cover={t.cover} onChange={(p) => edit((c) => { Object.assign(c.testimonials[ti], p); })} />
            </Card>
          ))}
          <button type="button" className={btn} disabled={cfg.testimonials.length >= LIMITS.testimonials} onClick={() => edit((c) => {
            c.testimonials.push({ id: uid("quote"), eyebrow: "What a student said", quote: "", author: "", title: "", titleEm: "", subtitle: "", model: "", cover: "", slug: "", variantGroup: "Subject", variantValue: "", ctaLabel: "View Details", linkLabel: "Order a copy", linkHref: "/products" } as TestimonialCfg);
          })}><Plus className="w-4 h-4" /> Add testimonial</button>
        </div>
      )}

    </div>
  );
}

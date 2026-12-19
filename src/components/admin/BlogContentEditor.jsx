import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  BookOpenText,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Sparkles,
  Superscript,
  Trash2,
} from "lucide-react";

const escapeHtml = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const ToolButton = ({ title, children, onClick, active = false }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-md border px-2 text-xs font-bold transition-colors cursor-pointer ${
      active
        ? "border-amber-500 bg-amber-500/20 text-amber-300"
        : "border-stone-700 bg-slate-900 text-stone-300 hover:border-amber-500/60 hover:text-amber-300"
    }`}
  >
    {children}
  </button>
);

export default function BlogContentEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const [highlightOpen, setHighlightOpen] = useState(false);
  const [highlightText, setHighlightText] = useState("");

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || editor.innerHTML === value) return;
    editor.innerHTML = value || "<p><br></p>";
  }, [value]);

  const rememberSelection = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    const selection = window.getSelection();
    selection.removeAllRanges();
    if (savedRangeRef.current) selection.addRange(savedRangeRef.current);
    else {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      selection.addRange(range);
    }
  };

  const sync = () => {
    rememberSelection();
    onChange(editorRef.current?.innerHTML || "");
  };

  const runCommand = (command, commandValue = null) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, commandValue);
    sync();
  };

  const insertHtml = (html) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    sync();
  };

  const addLink = () => {
    const href = window.prompt("Bağlantı adresini girin:", "https://");
    if (!href) return;
    runCommand("createLink", href);
  };

  const addFootnote = () => {
    const number = window.prompt("Dipnot numarasını girin:");
    if (!number?.trim()) return;
    insertHtml(`<sup>${escapeHtml(number.trim())}</sup>`);
  };

  const addBibliography = () => {
    insertHtml("<h2>Kaynakça</h2><ol><li>Kaynak bilgisini buraya yazın.</li></ol><p><br></p>");
  };

  const addHighlight = () => {
    const text = highlightText.trim();
    if (!text) return;
    insertHtml(
      `<aside data-highlight-block="true">${escapeHtml(text).replaceAll("\n", "<br>")}</aside><p><br></p>`,
    );
    setHighlightText("");
    setHighlightOpen(false);
  };

  const removeHighlight = () => {
    restoreSelection();
    const selection = window.getSelection();
    const node = selection?.rangeCount ? selection.getRangeAt(0).startContainer : null;
    const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
    const highlight = element?.closest?.("[data-highlight-block]");
    if (!highlight || !editorRef.current?.contains(highlight)) {
      window.alert("Önce silmek istediğiniz vurgu bloğunun içine tıklayın.");
      return;
    }
    highlight.remove();
    sync();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-stone-700 bg-slate-950 focus-within:border-amber-500">
      <div className="flex flex-wrap gap-1.5 border-b border-stone-800 bg-slate-950 p-2">
        <ToolButton title="Paragraf" onClick={() => runCommand("formatBlock", "p")}>P</ToolButton>
        <ToolButton title="Kalın" onClick={() => runCommand("bold")}><Bold className="h-4 w-4" /></ToolButton>
        <ToolButton title="İtalik" onClick={() => runCommand("italic")}><Italic className="h-4 w-4" /></ToolButton>
        <ToolButton title="Alt başlık" onClick={() => runCommand("formatBlock", "h2")}><Heading2 className="h-4 w-4" /></ToolButton>
        <ToolButton title="Küçük alt başlık" onClick={() => runCommand("formatBlock", "h3")}><Heading3 className="h-4 w-4" /></ToolButton>
        <ToolButton title="Alıntı" onClick={() => runCommand("formatBlock", "blockquote")}><Quote className="h-4 w-4" /></ToolButton>
        <ToolButton title="Normal liste" onClick={() => runCommand("insertUnorderedList")}><List className="h-4 w-4" /></ToolButton>
        <ToolButton title="Numaralı liste" onClick={() => runCommand("insertOrderedList")}><ListOrdered className="h-4 w-4" /></ToolButton>
        <ToolButton title="Bölüm ayırıcı" onClick={() => runCommand("insertHorizontalRule")}><Minus className="h-4 w-4" /></ToolButton>
        <ToolButton title="Bağlantı" onClick={addLink}><Link2 className="h-4 w-4" /></ToolButton>
        <ToolButton title="Dipnot numarası" onClick={addFootnote}><Superscript className="h-4 w-4" /></ToolButton>
        <ToolButton title="Kaynakça ekle" onClick={addBibliography}><BookOpenText className="h-4 w-4" /></ToolButton>
        <ToolButton title="Vurgulu yazı bloğu ekle" active={highlightOpen} onClick={() => setHighlightOpen((open) => !open)}>
          <Sparkles className="h-4 w-4" /> Vurgu
        </ToolButton>
        <ToolButton title="Seçili vurgu bloğunu sil" onClick={removeHighlight}><Trash2 className="h-4 w-4" /></ToolButton>
      </div>

      {highlightOpen && (
        <div className="flex flex-col gap-2 border-b border-amber-500/20 bg-amber-500/5 p-3">
          <label className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Vurgulu yazı bloğu
          </label>
          <textarea
            rows={3}
            value={highlightText}
            onChange={(event) => setHighlightText(event.target.value)}
            className="w-full resize-y rounded-lg border border-stone-700 bg-slate-950 px-3 py-2 text-sm text-stone-100 outline-none focus:border-amber-500"
            placeholder="Birden fazla satır yazabilirsiniz..."
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setHighlightOpen(false)} className="px-3 py-2 text-xs font-bold text-stone-400 hover:text-stone-200 cursor-pointer">
              Vazgeç
            </button>
            <button type="button" onClick={addHighlight} className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-stone-950 hover:bg-amber-600 cursor-pointer">
              İmlecin Olduğu Yere Ekle
            </button>
          </div>
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Makale içeriği"
        aria-multiline="true"
        onInput={sync}
        onKeyUp={rememberSelection}
        onMouseUp={rememberSelection}
        onFocus={rememberSelection}
        className="blog-editor min-h-80 px-5 py-4 text-base leading-relaxed text-stone-100 outline-none"
      />
    </div>
  );
}

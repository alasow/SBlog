"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Code2, FileText, GripVertical, Heading2, Image as ImageIcon, Link2, Minus, Plus, Quote, Rows3, Table2, Trash2, Video } from "lucide-react";
import { youtubeEmbedUrl } from "@/lib/blog-embeds";
import BlogCallout, { calloutStyles, isCalloutKind, type CalloutKind } from "@/components/BlogCallout";

type BlockType = "paragraph" | "heading" | "quote" | "code" | "list" | "table" | "image" | "video" | "link" | "divider" | CalloutKind;
type TextAlignment = "left" | "center" | "right" | "justify";
type BlogBlock = { id: string; type: BlockType; text?: string; url?: string; alt?: string; rows?: string[][]; align?: TextAlignment };

const blockTools: { type: BlockType; label: string; icon: typeof FileText }[] = [
  { type: "paragraph", label: "Paragraph", icon: AlignLeft },
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "note", label: "Note", icon: calloutStyles.note.icon },
  { type: "warning", label: "Warning", icon: calloutStyles.warning.icon },
  { type: "tip", label: "Tip", icon: calloutStyles.tip.icon },
  { type: "list", label: "List", icon: Rows3 },
  { type: "table", label: "Table", icon: Table2 },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "video", label: "Video", icon: Video },
  { type: "link", label: "Link", icon: Link2 },
  { type: "code", label: "Code", icon: Code2 },
  { type: "divider", label: "Divider", icon: Minus },
];

function makeBlock(type: BlockType): BlogBlock {
  const id = crypto.randomUUID();
  if (type === "paragraph") return { id, type, text: "", align: "justify" };
  if (isCalloutKind(type)) return { id, type, text: "" };
  if (type === "table") return { id, type, rows: [["Column 1", "Column 2"], ["", ""]] };
  if (type === "heading") return { id, type, text: "Section heading" };
  if (type === "quote") return { id, type, text: "Write a useful quote or key idea…" };
  if (type === "code") return { id, type, text: "Write or paste code here…" };
  if (type === "list") return { id, type, text: "First item\nSecond item" };
  if (type === "image") return { id, type, url: "", alt: "" };
  if (type === "video") return { id, type, text: "Video lesson", url: "" };
  if (type === "link") return { id, type, text: "Link text", url: "" };
  return { id, type, text: "" };
}

function cellsFromLine(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

function parseContent(markdown: string): BlogBlock[] {
  const lines = markdown.split("\n");
  const blocks: BlogBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trimEnd();
    if (!line.trim()) { index += 1; continue; }
    const alignedParagraph = line.match(/^:::paragraph align=(left|center|right|justify)$/);
    const callout = line.match(/^:::(note|warning|tip)$/);
    if (callout) {
      const text: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ":::") text.push(lines[index++]);
      if (index < lines.length) index += 1;
      blocks.push({ id: `loaded-${blocks.length}`, type: callout[1] as CalloutKind, text: text.join("\n") });
    } else if (alignedParagraph) {
      const text: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ":::") text.push(lines[index++]);
      if (index < lines.length) index += 1;
      blocks.push({ id: `loaded-${blocks.length}`, type: "paragraph", text: text.join("\n"), align: alignedParagraph[1] as TextAlignment });
    } else if (/^```/.test(line)) {
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index].trim())) code.push(lines[index++]);
      if (index < lines.length) index += 1;
      blocks.push({ id: `loaded-${blocks.length}`, type: "code", text: code.join("\n") });
    } else if (/^#{1,2}\s+/.test(line)) {
      blocks.push({ id: `loaded-${blocks.length}`, type: "heading", text: line.replace(/^#{1,2}\s+/, "") });
      index += 1;
    } else if (/^(---+|___+|\*\*\*+)$/.test(line.trim())) {
      blocks.push({ id: `loaded-${blocks.length}`, type: "divider" });
      index += 1;
    } else if (line.trim().startsWith("|") && lines[index + 1]?.trim().match(/^\|?\s*:?-{3,}/)) {
      const rows = [cellsFromLine(line)];
      index += 2;
      while (index < lines.length && lines[index].trim().startsWith("|")) rows.push(cellsFromLine(lines[index++]));
      const width = Math.max(1, ...rows.map((row) => row.length));
      blocks.push({ id: `loaded-${blocks.length}`, type: "table", rows: rows.map((row) => Array.from({ length: width }, (_, cellIndex) => row[cellIndex] ?? "")) });
    } else if (/^!\[[^\]]*\]\([^)]+\)$/.test(line.trim())) {
      const image = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/)!;
      if (image[1].startsWith("video:")) blocks.push({ id: `loaded-${blocks.length}`, type: "video", text: image[1].slice(6), url: image[2] });
      else blocks.push({ id: `loaded-${blocks.length}`, type: "image", alt: image[1], url: image[2] });
      index += 1;
    } else if (/^\[[^\]]+\]\([^)]+\)$/.test(line.trim())) {
      const link = line.trim().match(/^\[([^\]]+)\]\(([^)]+)\)$/)!;
      blocks.push({ id: `loaded-${blocks.length}`, type: "link", text: link[1], url: link[2] });
      index += 1;
    } else if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) quote.push(lines[index++].replace(/^>\s?/, ""));
      blocks.push({ id: `loaded-${blocks.length}`, type: "quote", text: quote.join("\n") });
    } else if (/^[-*]\s+|^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && (/^[-*]\s+|^\d+\.\s+/.test(lines[index]))) items.push(lines[index++].replace(/^[-*]\s+|^\d+\.\s+/, ""));
      blocks.push({ id: `loaded-${blocks.length}`, type: "list", text: items.join("\n") });
    } else {
      const paragraph = [line];
      index += 1;
      while (index < lines.length && lines[index].trim() && !/^:::(note|warning|tip)$|^:::paragraph align=(left|center|right|justify)$|^```|^#{1,2}\s+|^(---+|___+|\*\*\*+)$|^>\s?|^[-*]\s+|^\d+\.\s+|^!\[[^\]]*\]\([^)]+\)$|^\[[^\]]+\]\([^)]+\)$/.test(lines[index]) && !(lines[index].trim().startsWith("|") && lines[index + 1]?.trim().match(/^\|?\s*:?-{3,}/))) paragraph.push(lines[index++]);
      blocks.push({ id: `loaded-${blocks.length}`, type: "paragraph", text: paragraph.join("\n") });
    }
  }
  return blocks;
}

function serializeContent(blocks: BlogBlock[]) {
  return blocks.map((block) => {
    if (isCalloutKind(block.type)) return `:::${block.type}\n${block.text ?? ""}\n:::`;
    if (block.type === "heading") return `## ${block.text ?? ""}`;
    if (block.type === "paragraph") return block.text?.trim() ? (block.align && block.align !== "justify" ? `:::paragraph align=${block.align}\n${block.text}\n:::` : block.text) : "";
    if (block.type === "quote") return (block.text ?? "").split("\n").map((line) => `> ${line}`).join("\n");
    if (block.type === "code") return `\`\`\`text\n${block.text ?? ""}\n\`\`\``;
    if (block.type === "list") return (block.text ?? "").split("\n").filter(Boolean).map((line) => `- ${line}`).join("\n");
    if (block.type === "image") return block.url?.trim() ? `![${block.alt ?? ""}](${block.url.trim()})` : "";
    if (block.type === "video") return block.url?.trim() ? `![video:${block.text?.trim() || "Video lesson"}](${block.url.trim()})` : "";
    if (block.type === "link") return block.url?.trim() ? `[${block.text?.trim() || "Link text"}](${block.url.trim()})` : "";
    if (block.type === "table") {
      const rows = block.rows?.length ? block.rows : [["Column 1", "Column 2"], ["", ""]];
      const width = Math.max(1, ...rows.map((row) => row.length));
      const rowText = (row: string[]) => `| ${Array.from({ length: width }, (_, i) => (row[i] ?? "").replaceAll("|", "\\|")).join(" | ")} |`;
      return [rowText(rows[0]), rowText(Array.from({ length: width }, () => "---")), ...rows.slice(1).map(rowText)].join("\n");
    }
    if (block.type === "divider") return "---";
    return block.text ?? "";
  }).filter((block) => block.trim()).join("\n\n");
}

export default function BlogBlockEditor({ content, onChange, disabled = false }: { content: string; onChange: (content: string) => void; disabled?: boolean }) {
  const [blocks, setBlocks] = useState(() => parseContent(content));
  const lastLocalValue = useRef(content);
  const dragging = useRef<string | null>(null);

  useEffect(() => {
    if (content !== lastLocalValue.current) {
      lastLocalValue.current = content;
      setBlocks(parseContent(content));
    }
  }, [content]);

  function commit(next: BlogBlock[]) {
    setBlocks(next);
    const markdown = serializeContent(next);
    lastLocalValue.current = markdown;
    onChange(markdown);
  }

  function insert(type: BlockType, index = blocks.length) {
    const next = blocks.slice();
    next.splice(index, 0, makeBlock(type));
    commit(next);
  }

  function update(id: string, patch: Partial<BlogBlock>) {
    commit(blocks.map((block) => block.id === id ? { ...block, ...patch } : block));
  }

  function dropAt(index: number, event: React.DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const raw = event.dataTransfer.getData("application/x-sarmad-blog-block");
    if (!raw) return;
    if (raw.startsWith("new:")) { insert(raw.slice(4) as BlockType, index); return; }
    const from = blocks.findIndex((block) => block.id === raw);
    if (from < 0 || from === index || from + 1 === index) return;
    const next = blocks.slice();
    const [moving] = next.splice(from, 1);
    next.splice(from < index ? index - 1 : index, 0, moving);
    commit(next);
  }

  return <div className="min-h-[360px] bg-white p-3 sm:p-4">
    <div role="toolbar" aria-label="Insert article components" className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-[#e7edf4] bg-white pb-3">
      <span className="mr-1 text-[11px] font-semibold text-[#718096]">Add block</span>
      {blockTools.map(({ type, label, icon: Icon }) => <button key={type} type="button" draggable={!disabled} disabled={disabled} onDragStart={(event) => event.dataTransfer.setData("application/x-sarmad-blog-block", `new:${type}`)} onClick={() => insert(type)} title={`Add ${label}`} className="inline-flex min-h-8 items-center gap-1.5 rounded border border-transparent px-2 text-xs font-medium text-[#53627b] hover:border-[#dbe3ef] hover:bg-[#f5f7fb] hover:text-[#373dbb] disabled:opacity-50"><Icon className="h-3.5 w-3.5" aria-hidden="true" />{label}</button>)}
      <span className="ml-auto hidden text-[10px] text-[#8290a5] sm:inline">Drag blocks to reorder</span>
    </div>
    <div className="space-y-2">
      {blocks.map((block, index) => <article key={block.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropAt(index, event)} className={`group relative rounded-md border border-[#dbe3ef] bg-white p-3 transition hover:border-[#bdc9dc] ${dragging.current === block.id ? "opacity-50" : ""}`}>
        <header draggable={!disabled} onDragStart={(event) => { dragging.current = block.id; event.dataTransfer.setData("application/x-sarmad-blog-block", block.id); }} onDragEnd={() => { dragging.current = null; }} className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-[#8290a5]"><GripVertical className="h-3.5 w-3.5 cursor-grab text-[#9aa7b8]" aria-hidden="true" />{block.type === "list" ? "List · one item per line" : block.type}<button type="button" disabled={disabled} onClick={() => commit(blocks.filter((item) => item.id !== block.id))} aria-label={`Remove ${block.type} block`} className="ml-auto grid h-7 w-7 place-items-center rounded text-[#8290a5] hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></button></header>
        {block.type === "heading" ? <input disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} placeholder="Section heading" className="w-full border-0 bg-transparent p-0 text-xl font-semibold leading-8 text-[#172033] outline-none placeholder:text-[#a0aabb] focus:ring-0 disabled:opacity-60" /> : null}
        {block.type === "paragraph" && <><div role="group" aria-label="Paragraph alignment" className="mb-2 flex items-center gap-1"><span className="mr-1 text-[10px] font-medium normal-case tracking-normal text-[#8995a8]">Align</span>{([{ value: "left", label: "Align left", icon: AlignLeft }, { value: "center", label: "Align center", icon: AlignCenter }, { value: "right", label: "Align right", icon: AlignRight }, { value: "justify", label: "Justify", icon: AlignJustify }] as const).map(({ value, label, icon: Icon }) => <button key={value} type="button" disabled={disabled} aria-label={label} aria-pressed={(block.align ?? "justify") === value} onClick={() => update(block.id, { align: value })} className={`grid h-7 w-7 place-items-center rounded border transition disabled:opacity-50 ${(block.align ?? "justify") === value ? "border-[#cbd2fa] bg-[#eef0ff] text-[#373dbb]" : "border-transparent text-[#718096] hover:border-[#dbe3ef] hover:bg-[#f8faff]"}`}><Icon className="h-3.5 w-3.5" aria-hidden="true" /></button>)}</div><textarea disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} rows={Math.max(2, Math.min(8, (block.text ?? "").split("\n").length + 1))} placeholder="Write your paragraph here…" style={{ textAlign: block.align ?? "justify" }} className="w-full resize-y border-0 bg-transparent p-0 text-[15px] leading-7 text-[#33445e] outline-none placeholder:text-[#9aa6b7] focus:ring-0 disabled:opacity-60" /></>}
        {block.type === "quote" ? <textarea disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} rows={2} placeholder="Write a quote or key idea…" className="w-full resize-y border-l-4 border-[#f0b64b] bg-[#fffaf0] px-4 py-3 text-[15px] italic leading-7 text-[#52627b] outline-none placeholder:text-[#a68b55] focus:ring-0 disabled:opacity-60" /> : null}
        {isCalloutKind(block.type) && <BlogCallout kind={block.type}><textarea aria-label={`${calloutStyles[block.type].label} content`} disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} rows={Math.max(2, Math.min(8, (block.text ?? "").split("\n").length + 1))} placeholder={`Write your ${block.type} here… Markdown links and inline code are supported.`} className="w-full resize-y border-0 bg-transparent p-0 text-[15px] leading-7 text-[#33445e] outline-none placeholder:text-[#9aa6b7] focus:ring-0 disabled:opacity-60" /></BlogCallout>}
        {block.type === "code" ? <textarea disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} rows={4} placeholder="Write or paste code…" spellCheck={false} className="w-full resize-y rounded bg-[#101a2e] p-3 font-mono text-sm leading-6 text-[#e7efff] outline-none placeholder:text-[#93a4c0] focus:ring-2 focus:ring-inset focus:ring-[#7f8df0] disabled:opacity-60" /> : null}
        {block.type === "list" ? <textarea disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} rows={Math.max(2, Math.min(7, (block.text ?? "").split("\n").length + 1))} placeholder={"Write one list item per line…"} className="w-full resize-y border-0 bg-transparent p-0 text-[15px] leading-7 text-[#33445e] outline-none placeholder:text-[#9aa6b7] focus:ring-0 disabled:opacity-60" /> : null}
        {block.type === "image" && <div className="space-y-2"><input disabled={disabled} value={block.url ?? ""} onChange={(event) => update(block.id, { url: event.target.value })} placeholder="Paste an image URL" className="h-9 w-full rounded border border-[#dbe3ef] px-2.5 text-sm text-[#33445e] outline-none focus:border-[#8192c0]" /><input disabled={disabled} value={block.alt ?? ""} onChange={(event) => update(block.id, { alt: event.target.value })} placeholder="Describe this image for accessibility" className="h-9 w-full rounded border border-[#dbe3ef] px-2.5 text-sm text-[#33445e] outline-none focus:border-[#8192c0]" />{block.url && !block.url.startsWith("//") && (block.url.startsWith("/") || /^https?:\/\//i.test(block.url)) && <Image src={block.url} alt={block.alt ?? ""} width={1000} height={560} unoptimized className="max-h-64 max-w-full rounded object-contain" />}</div>}
        {block.type === "video" && <div className="space-y-2"><input disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} placeholder="Video title" className="h-9 w-full rounded border border-[#dbe3ef] px-2.5 text-sm font-medium text-[#33445e] outline-none focus:border-[#8192c0]" /><input disabled={disabled} value={block.url ?? ""} onChange={(event) => update(block.id, { url: event.target.value })} placeholder="Paste a YouTube video URL" className="h-9 w-full rounded border border-[#dbe3ef] px-2.5 text-sm text-[#33445e] outline-none focus:border-[#8192c0]" />{block.url && youtubeEmbedUrl(block.url) && <iframe title={block.text || "Embedded video"} src={youtubeEmbedUrl(block.url) ?? undefined} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="aspect-video w-full rounded-md bg-[#101a2e]" />}</div>}
        {block.type === "link" && <div className="grid gap-2 sm:grid-cols-2"><input disabled={disabled} value={block.text ?? ""} onChange={(event) => update(block.id, { text: event.target.value })} placeholder="Link text" className="h-9 rounded border border-[#dbe3ef] px-2.5 text-sm text-[#33445e] outline-none focus:border-[#8192c0]" /><input disabled={disabled} value={block.url ?? ""} onChange={(event) => update(block.id, { url: event.target.value })} placeholder="https://…" className="h-9 rounded border border-[#dbe3ef] px-2.5 text-sm text-[#33445e] outline-none focus:border-[#8192c0]" /></div>}
        {block.type === "table" && <div className="overflow-x-auto"><table className="w-full min-w-[360px] border-collapse text-left"><thead><tr>{(block.rows?.[0] ?? []).map((cell, column) => <th key={column} className="border border-[#dbe3ef] bg-[#f1f4fa] p-1.5"><input aria-label={`Table header ${column + 1}`} disabled={disabled} value={cell} onChange={(event) => { const rows = (block.rows ?? []).map((row) => row.slice()); rows[0][column] = event.target.value; update(block.id, { rows }); }} placeholder={`Column ${column + 1}`} className="w-full min-w-24 bg-transparent text-xs font-semibold text-[#293b57] outline-none" /></th>)}</tr></thead><tbody>{(block.rows ?? []).slice(1).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, column) => <td key={column} className="border border-[#dbe3ef] p-1.5"><input aria-label={`Table row ${rowIndex + 1}, column ${column + 1}`} disabled={disabled} value={cell} onChange={(event) => { const rows = (block.rows ?? []).map((item) => item.slice()); rows[rowIndex + 1][column] = event.target.value; update(block.id, { rows }); }} placeholder="Write here" className="w-full min-w-24 bg-transparent text-sm text-[#33445e] outline-none" /></td>)}</tr>)}</tbody></table><div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={disabled} onClick={() => update(block.id, { rows: [...(block.rows ?? []), Array.from({ length: block.rows?.[0]?.length ?? 2 }, () => "")] })} className="inline-flex min-h-7 items-center gap-1 rounded border border-[#dbe3ef] px-2 text-[11px] font-medium text-[#53627b] hover:bg-[#f6f8fb]"><Plus className="h-3 w-3" />Row</button><button type="button" disabled={disabled} onClick={() => update(block.id, { rows: (block.rows ?? []).map((row) => [...row, ""]) })} className="inline-flex min-h-7 items-center gap-1 rounded border border-[#dbe3ef] px-2 text-[11px] font-medium text-[#53627b] hover:bg-[#f6f8fb]"><Plus className="h-3 w-3" />Column</button></div></div>}
        {block.type === "divider" && <div className="flex h-8 items-center"><hr className="w-full border-[#dbe3ef]" /></div>}
        <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropAt(index + 1, event)} className="absolute -bottom-1 left-4 right-4 z-10 h-2" />
      </article>)}
      <button type="button" disabled={disabled} onClick={() => insert("paragraph")} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropAt(blocks.length, event)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-dashed border-[#cbd7e6] bg-white text-xs font-medium text-[#718096] hover:border-[#8998cb] hover:text-[#373dbb] disabled:opacity-50"><Plus className="h-4 w-4" />Add a content block</button>
    </div>
  </div>;
}

import Image from "next/image";
import { youtubeEmbedUrl } from "@/lib/blog-embeds";
import BlogCallout, { isCalloutKind } from "@/components/BlogCallout";

export default function BlogMarkdownContent({ content, className = "" }: { content: string; className?: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  const skipped = new Set<number>();
  let codeLines: string[] = [];
  let inCode = false;

  lines.forEach((line, index) => {
    if (skipped.has(index)) return;
    const aligned = line.match(/^:::paragraph align=(left|center|right|justify)$/);
    if (aligned && !inCode) {
      const text: string[] = [];
      let next = index + 1;
      while (next < lines.length && lines[next].trim() !== ":::") { text.push(lines[next]); skipped.add(next++); }
      if (next < lines.length) skipped.add(next);
      blocks.push(<p key={`aligned-${index}`} style={{ textAlign: aligned[1] as "left" | "center" | "right" | "justify" }} className="my-3 whitespace-pre-wrap text-[15px] leading-7 text-[#33445e]">{renderInline(text.join("\n"), index)}</p>);
      return;
    }
    if (line.trim().startsWith("```")) {
      if (inCode) {
        blocks.push(<pre key={`code-${index}`} className="my-4 overflow-x-auto rounded-md bg-[#101a2e] p-4 text-sm leading-6 text-[#e7efff]"><code>{codeLines.join("\n")}</code></pre>);
        codeLines = [];
      }
      inCode = !inCode;
      return;
    }
    if (inCode) { codeLines.push(line); return; }
    const callout = line.match(/^:::(note|warning|tip)$/);
    if (callout && isCalloutKind(callout[1])) {
      const text: string[] = [];
      let next = index + 1;
      while (next < lines.length && lines[next].trim() !== ":::") { text.push(lines[next]); skipped.add(next++); }
      if (next < lines.length) skipped.add(next);
      blocks.push(<BlogCallout key={`callout-${index}`} kind={callout[1]}><div className="whitespace-pre-wrap">{renderInline(text.join("\n"), index)}</div></BlogCallout>);
      return;
    }
    if (!line.trim()) return;
    if (/^(---+|___+|\*\*\*+)$/.test(line.trim())) {
      blocks.push(<hr key={`divider-${index}`} className="my-6 border-[#dbe3ef]" />);
      return;
    }
    if (line.trim().startsWith("|") && lines[index + 1]?.trim().match(/^\|?\s*:?-{3,}/)) {
      const parseRow = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      const headers = parseRow(line);
      skipped.add(index + 1);
      const bodyRows: string[][] = [];
      let next = index + 2;
      while (next < lines.length && lines[next].trim().startsWith("|")) { bodyRows.push(parseRow(lines[next])); skipped.add(next++); }
      blocks.push(<div key={`table-${index}`} className="my-5 overflow-x-auto rounded-md border border-[#dbe3ef]"><table className="w-full border-collapse text-left text-sm"><thead className="bg-[#f3f6fb]"><tr>{headers.map((cell, cellIndex) => <th key={cellIndex} className="border-b border-[#dbe3ef] px-3 py-2 font-semibold text-[#273852]">{renderInline(cell, index + cellIndex)}</th>)}</tr></thead><tbody>{bodyRows.map((row, rowIndex) => <tr key={rowIndex}>{headers.map((_, cellIndex) => <td key={cellIndex} className="border-b border-[#edf0f5] px-3 py-2 text-[#465771]">{renderInline(row[cellIndex] ?? "", index + rowIndex + cellIndex)}</td>)}</tr>)}</tbody></table></div>);
      return;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const headingClass = heading[1].length === 1 ? "mt-6 text-2xl" : heading[1].length === 2 ? "mt-5 text-xl" : "mt-4 text-lg";
      blocks.push(<h2 id={headingId(heading[2])} key={`heading-${index}`} className={`${headingClass} scroll-mt-24 font-semibold text-[#142039]`}>{renderInline(heading[2], index)}</h2>);
      return;
    }
    if (/^>\s?/.test(line)) {
      blocks.push(<blockquote key={`quote-${index}`} className="my-3 border-l-4 border-[#f0b64b] bg-[#fffaf0] px-4 py-2 text-[#52627b]">{renderInline(line.replace(/^>\s?/, ""), index)}</blockquote>);
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      blocks.push(<p key={`list-${index}`} className="ml-5 list-item list-disc text-[15px] leading-7 text-[#33445e]">{renderInline(line.replace(/^[-*]\s+/, ""), index)}</p>);
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      blocks.push(<p key={`ordered-${index}`} className="ml-5 list-item list-decimal text-[15px] leading-7 text-[#33445e]">{renderInline(line.replace(/^\d+\.\s+/, ""), index)}</p>);
      return;
    }
    blocks.push(<p key={`paragraph-${index}`} className="my-3 whitespace-pre-wrap text-justify text-[15px] leading-7 text-[#33445e]">{renderInline(line, index)}</p>);
  });
  if (inCode && codeLines.length) blocks.push(<pre key="code-tail" className="my-4 overflow-x-auto rounded-md bg-[#101a2e] p-4 text-sm leading-6 text-[#e7efff]"><code>{codeLines.join("\n")}</code></pre>);
  return blocks.length ? <div className={className}>{blocks}</div> : <p className="text-sm text-[#8995a8]">Article content will appear here.</p>;
}

function headingId(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
}

function renderInline(text: string, lineKey: number) {
  const tokens = text.split(/(!\[[^\]]*\]\((?:https?:\/\/[^)\s]+|\/(?!\/)[^)\s]*)\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/[^)\s]+|\/(?!\/)[^)\s]*)\))/g).filter(Boolean);
  return tokens.map((token, index) => {
    const image = token.match(/^!\[([^\]]*)\]\((.+)\)$/);
    if (image?.[1].startsWith("video:")) {
      const embed = youtubeEmbedUrl(image[2]);
      if (embed) return <iframe key={`${lineKey}-${index}`} title={image[1].slice(6) || "Embedded video"} src={embed} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="my-5 aspect-video w-full rounded-md bg-[#101a2e]" />;
    }
    if (image && !image[2].startsWith("//") && (image[2].startsWith("/") || /^https?:\/\//i.test(image[2]))) return <Image key={`${lineKey}-${index}`} src={image[2]} alt={image[1]} width={900} height={506} unoptimized className="my-3 inline-block max-h-80 max-w-full rounded-md object-contain align-middle" />;
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={`${lineKey}-${index}`} className="font-semibold text-[#172033]">{token.slice(2, -2)}</strong>;
    if (token.startsWith("*") && token.endsWith("*")) return <em key={`${lineKey}-${index}`}>{token.slice(1, -1)}</em>;
    if (token.startsWith("`") && token.endsWith("`")) return <code key={`${lineKey}-${index}`} className="rounded bg-[#f0f3f8] px-1 py-0.5 font-mono text-[0.9em] text-[#33445e]">{token.slice(1, -1)}</code>;
    const link = token.match(/^\[([^\]]+)\]\((.+)\)$/);
    if (link && (link[2].startsWith("https://") || link[2].startsWith("http://") || (link[2].startsWith("/") && !link[2].startsWith("//")))) return <a key={`${lineKey}-${index}`} href={link[2]} className="font-medium text-[#373dbb] underline underline-offset-2" target={link[2].startsWith("http") ? "_blank" : undefined} rel={link[2].startsWith("http") ? "noreferrer" : undefined}>{link[1]}</a>;
    return token;
  });
}

import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import type { BlogPost } from "@/data/blog";

export function InlineText({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\((?:https?:\/\/(?:[^\s()]|\([^()]*\))+|\/(?!\/)[^\s()]*)\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^()]*\))+|\/(?!\/)[^\s()]*)\)$/);
    if (link) return <a key={index} href={link[2]}>{link[1]}</a>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

type ArticleBlock = NonNullable<BlogPost["articleBody"]>[number];

function ArticleBlockView({ block, index }: { block: ArticleBlock; index: number }) {
  if (block.type === "heading") return <h2>{block.text}</h2>;
  if (block.type === "paragraph") return <p><InlineText text={block.text} /></p>;
  if (block.type === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return <Tag>{block.items.map((item, itemIndex) => <li key={itemIndex}><InlineText text={item} /></li>)}</Tag>;
  }
  if (block.type === "callout") {
    const decision = block.tone === "warning" ? "HOLD" : block.tone === "positive" ? "PROCEED" : undefined;
    return (
      <div className="ins-decision" data-decision={decision} style={decision ? undefined : { background: "#f6f4ef" }}>
        <p><strong><InlineText text={block.label} /></strong></p>
        <p><InlineText text={block.text} /></p>
      </div>
    );
  }
  if (block.type === "illustration") {
    const hasMobile = Boolean(block.mobileSrc && block.mobileSrc !== block.src);
    return (
      <figure className={block.width > block.height && block.width >= 800 ? "ins-wide" : undefined}>
        {hasMobile && block.mobileSrc ? (
          <Image src={block.mobileSrc} alt={block.alt} width={block.mobileWidth ?? 720} height={block.mobileHeight ?? 1180} sizes="(max-width: 1279px) 100vw, 0px" className="h-auto w-full xl:hidden" />
        ) : null}
        <Image src={block.src} alt={block.alt} width={block.width} height={block.height} sizes="(max-width: 1028px) 100vw, 980px" className={hasMobile ? "hidden h-auto w-full xl:block" : "h-auto w-full"} />
        <figcaption>{block.caption.includes("](") ? <InlineText text={block.caption} /> : block.caption}</figcaption>
      </figure>
    );
  }
  return (
    <div role="region" aria-label={`Article table ${index + 1}`} tabIndex={0} className={block.headers.length > 2 ? "ins-table ins-wide" : "ins-table"}>
      <table>
        <thead><tr>{block.headers.map((header, cellIndex) => <th key={cellIndex} scope="col">{header}</th>)}</tr></thead>
        <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th key={cellIndex} scope="row">{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function ArticleBody({
  blocks,
  inlineSlot,
  inlineAfterIndex,
}: {
  blocks: NonNullable<BlogPost["articleBody"]>;
  inlineSlot?: ReactNode;
  inlineAfterIndex?: number | null;
}) {
  return (
    <div data-article-body>
      {blocks.map((block, index) => (
        <Fragment key={index}>
          <ArticleBlockView block={block} index={index} />
          {inlineSlot && inlineAfterIndex === index ? inlineSlot : null}
        </Fragment>
      ))}
    </div>
  );
}

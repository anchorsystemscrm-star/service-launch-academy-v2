import type { ReactNode } from "react";

/** Render common generated text conventions using React escaping and no embedded HTML. */
export function CoachText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    const key = index++;
    if (!line) continue;

    if (line.startsWith("```")) {
      const code: string[] = [];
      while (index < lines.length && !lines[index].trim().startsWith("```")) code.push(lines[index++]);
      index++;
      blocks.push(<pre key={key}><code>{code.join("\n")}</code></pre>);
    } else if (/^#{1,6}\s/.test(line)) {
      blocks.push(<h3 key={key}>{line.replace(/^#{1,6}\s+/, "")}</h3>);
    } else if (/^(?:[-*]\s|\d+\.\s)/.test(line)) {
      const bullet = /^[-*]\s/.test(line) ? /^[-*]\s+/ : /^\d+\.\s+/;
      const entries = [line.replace(bullet, "")];
      while (index < lines.length && bullet.test(lines[index].trim())) entries.push(lines[index++].trim().replace(bullet, ""));
      const List = /^\d/.test(line) ? "ol" : "ul";
      blocks.push(<List key={key}>{entries.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</List>);
    } else {
      blocks.push(<p key={key}>{line}</p>);
    }
  }
  return <div className="sla-coach-text">{blocks}</div>;
}

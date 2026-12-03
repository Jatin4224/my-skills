import { Fragment } from "react";

const decode = (s: string) => s.replace(/&amp;/g, "&");

export function Marked({ html }: { html: string }) {
  return html.split(/(<mark>.*?<\/mark>)/).map((part, n) =>
    part.startsWith("<mark>") ? (
      <mark key={n}>{decode(part.slice(6, -7))}</mark>
    ) : (
      <Fragment key={n}>{decode(part)}</Fragment>
    ),
  );
}

export const plain = (html: string) => decode(html.replace(/<\/?mark>/g, ""));

import { Fragment } from "react";
import { parseRich, splitLines } from "./translate";

/** A text whose `\n` are line breaks of the layout (a heading that is set in two lines). */
export function BreakLines({ text }: { text: string }) {
  return (
    <>
      {splitLines(text).map((line, index) => (
        <Fragment key={index}>
          {index > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}

/** A text with `**bold**` words. Built from elements, so nothing in a text can become markup. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((part, index) =>
        part.bold ? <strong key={index}>{part.text}</strong> : <Fragment key={index}>{part.text}</Fragment>,
      )}
    </>
  );
}

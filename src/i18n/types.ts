import type en from "./catalog/en";

/** Every text of the app has a key. English is the fallback language, so it defines the keys. */
export type MessageKey = keyof typeof en;

/** The texts of one language: all the keys, nothing else (TypeScript checks it in each catalog). */
export type Messages = Readonly<Record<MessageKey, string>>;

/** What goes into the `{placeholders}` of a text. */
export type Params = Readonly<Record<string, string | number>>;

type English = typeof en;

/** The names of the `{placeholders}` of a text: "{n} of {total}" has n and total. */
type PlaceholderNames<S extends string> = S extends `${string}{${infer Name}}${infer Rest}`
  ? Name | PlaceholderNames<Rest>
  : never;

/** The parameters a text needs: one for each `{placeholder}` of its English text, no more. */
export type ParamsOf<K extends MessageKey> = {
  readonly [Name in PlaceholderNames<English[K]>]: string | number;
};

/** The keys of the texts that have no `{placeholders}`. */
export type PlainKey = {
  [K in MessageKey]: [PlaceholderNames<English[K]>] extends [never] ? K : never;
}[MessageKey];

/**
 * A text that is not turned into words yet: which one it is, and what goes into its placeholders
 * (TypeScript demands exactly those the text has). Whatever has to survive a change of the
 * language (an error that is on the screen) is kept as a Message and put into words only when it
 * is drawn, in the language of that moment.
 */
export type Message = {
  [K in MessageKey]: [PlaceholderNames<English[K]>] extends [never]
    ? { readonly key: K; readonly params?: undefined }
    : { readonly key: K; readonly params: ParamsOf<K> };
}[MessageKey];

/** Puts a text into words; a text with placeholders must be given their values. */
export type Translate = <K extends MessageKey>(
  key: K,
  ...args: [PlaceholderNames<English[K]>] extends [never] ? [params?: undefined] : [params: ParamsOf<K>]
) => string;
export type TranslateMessage = (message: Message) => string;

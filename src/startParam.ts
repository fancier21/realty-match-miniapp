/**
 * The launch parameter (`startapp`) a link to the Mini App may carry.
 *
 * Two kinds are known: `publish` (what the buttons under the older channel posts send, from
 * before source tags existed) and a source tag, `src_` plus up to 32 lowercase letters, digits
 * or underscores, which says where a person came from
 * (`https://t.me/<bot>?startapp=src_realtors_chat`). The backend accepts exactly these and
 * refuses everything else, so the same rule is kept here: a link the backend would refuse is
 * reported to the person at once instead of after they have typed their request.
 *
 * The backend keeps the same rule in `src/models/start_param.py`; change both together.
 */

export const PUBLISH_START_PARAM = "publish";

// No `m` flag: `$` means the end of the text, so a trailing newline does not pass.
const START_PARAM_PATTERN = /^(?:publish|src_[a-z0-9_]{1,32})$/;

export function isAllowedStartParam(value: unknown): value is string {
  return typeof value === "string" && START_PARAM_PATTERN.test(value);
}

/**
 * Telegram omits the parameter when the app is opened from the bot's profile or menu; that is
 * a supported way in and is the same as the bot's button as far as publishing goes.
 */
export function effectiveStartParam(startParam: string | null | undefined): string {
  return startParam ?? PUBLISH_START_PARAM;
}

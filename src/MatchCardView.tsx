import { Ban, ExternalLink, MessageCircle, Sparkles, Target } from "lucide-react";
import { memo, useEffect, useRef } from "react";
import {
  MATCH_CARD_TEXT,
  cardDetailRows,
  contactLabel,
  contactUrl,
  formatMatchTime,
  getMatchTime,
  sourcePostUrl,
  type CardMatch,
} from "./matches";

interface MatchCardViewProps {
  match: CardMatch;
  /** The request this match was found for can be withdrawn: the card has its own button, the bot's. */
  canWithdraw: boolean;
  /** The withdrawal of this very request is in progress. */
  isWithdrawing: boolean;
  /** Another withdrawal is in progress: this button waits for it. */
  isLocked: boolean;
  onOpenLink: (url: string) => void;
  onWithdraw: (match: CardMatch) => void;
}

/**
 * One match, with the blocks and words of the bot's message about it: the request it was
 * found for, the found variant, and the way to the original post. Whatever the card does not
 * have (no contact, no link) is simply not drawn, as in the message.
 *
 * Like the bot's message, the card ends the search of the request it belongs to: an
 * application can hold several ("1+1 or 1+2"), and each card withdraws only its own.
 */
export const MatchCardView = memo(function MatchCardView({
  match,
  canWithdraw,
  isWithdrawing,
  isLocked,
  onOpenLink,
  onWithdraw,
}: MatchCardViewProps) {
  const { card } = match;
  const rows = cardDetailRows(card);
  const contact = contactUrl(card);
  const post = sourcePostUrl(card);
  // When the match was found: two short lines in the corner, so they take little width.
  const when = getMatchTime(match.createdAt);
  const whenLabel = formatMatchTime(match.createdAt);

  // The button gives way to the note once the request is withdrawn. Focus would be lost with
  // the button, so it moves to the note (which also has it read out).
  const noteRef = useRef<HTMLParagraphElement>(null);
  const wasWithdrawn = useRef(match.leadWithdrawn);
  useEffect(() => {
    if (match.leadWithdrawn && !wasWithdrawn.current) {
      noteRef.current?.focus();
    }
    wasWithdrawn.current = match.leadWithdrawn;
  }, [match.leadWithdrawn]);

  return (
    <div role="listitem">
      <article
        className="match-card"
        aria-label={whenLabel ? `Совпадение от ${whenLabel}` : "Совпадение"}
      >
        <header className="match-card-header">
          <Target className="app-icon app-icon--sm" aria-hidden="true" />
          <h2 className="match-card-title">{MATCH_CARD_TEXT.title}</h2>
          {when && (
            <time className="match-card-when" dateTime={match.createdAt}>
              <span>{when.date}</span>
              <span className="visually-hidden">, </span>
              <span>{when.time}</span>
            </time>
          )}
        </header>

        <p className="match-card-request">
          <span className="match-card-label">{MATCH_CARD_TEXT.yourRequest}:</span> {card.your_request}
        </p>

        <div>
          <h3 className="match-card-subtitle">
            <Sparkles className="app-icon app-icon--xs" aria-hidden="true" />
            <span>{MATCH_CARD_TEXT.variant}</span>
          </h3>
          <dl className="match-card-rows">
            {rows.map((row) => (
              <div key={row.label} className="match-card-row">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {(contact || post || canWithdraw || match.leadWithdrawn) && (
          <div className="match-card-actions">
            {contact && (
              <button
                type="button"
                className="pill-cta-btn"
                onClick={() => onOpenLink(contact)}
                aria-label={`${MATCH_CARD_TEXT.contactButton} с ${contactLabel(card) ?? "автором"}`}
              >
                <MessageCircle className="app-icon app-icon--sm" aria-hidden="true" />
                {MATCH_CARD_TEXT.contactButton}
              </button>
            )}
            {post && (
              <button type="button" className="match-card-link" onClick={() => onOpenLink(post)}>
                {MATCH_CARD_TEXT.openPost}
                <ExternalLink className="app-icon app-icon--xs" aria-hidden="true" />
              </button>
            )}
            {match.leadWithdrawn ? (
              <p className="match-card-withdrawn" tabIndex={-1} ref={noteRef}>
                <Ban className="app-icon app-icon--xs" aria-hidden="true" />
                {MATCH_CARD_TEXT.withdrawnNote}
              </p>
            ) : (
              canWithdraw && (
                <button
                  type="button"
                  className="match-card-withdraw"
                  disabled={isWithdrawing || isLocked}
                  onClick={() => onWithdraw(match)}
                  aria-label={
                    isWithdrawing
                      ? "Снимаем заявку с поиска…"
                      : `${MATCH_CARD_TEXT.withdrawButton}: ${card.your_request}`
                  }
                >
                  <Ban className="app-icon app-icon--xs" aria-hidden="true" />
                  <span>
                    {isWithdrawing ? MATCH_CARD_TEXT.withdrawing : MATCH_CARD_TEXT.withdrawButton}
                  </span>
                </button>
              )
            )}
          </div>
        )}
      </article>
    </div>
  );
});

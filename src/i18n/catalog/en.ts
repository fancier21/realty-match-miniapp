/**
 * English: the fallback language, so it is in the main bundle and it defines the keys. The other
 * catalogs are typed after it (`Messages`): a key missing from one, or one it has extra, does not compile.
 *
 * In a text: `{name}` is a parameter, `\n` a line break, `**words**` bold.
 */
const en = {
  // --- Common ---------------------------------------------------------------------------------
  "common.close": "Close",
  "common.closeApp": "Close the app",
  "common.retry": "Try again",
  "common.reload": "Reload",
  "common.city": "Batumi",
  "common.myApplications": "My applications",
  "a11y.skipToContent": "Skip to the main content",

  // --- Header and navigation ------------------------------------------------------------------
  "header.region": "Region: ",
  "header.accountLabel": "My applications and account",
  "header.languageLabel": "Language",
  "nav.backToRole": "Back to the choice of role",
  "nav.backToApplications": "Back to my applications",

  // --- The screen shown when the app itself breaks --------------------------------------------
  "crash.title": "Something went wrong",
  "crash.description":
    "The app ran into an unexpected error. Please reload it; anything you haven't sent yet may not be saved.",

  // --- Screen 1: the choice of role -----------------------------------------------------------
  "direction.photoAlt": "Property in Batumi by the sea",
  "direction.title": "Find your\nproperty",
  "direction.subtitle": "Cozy apartments, stylish flats,\nhomes by the sea and more.",
  "direction.demand.aria": "I'm looking for property, go to creating an application",
  "direction.demand.label": "Looking for\nproperty",
  "direction.offer.aria": "I'm offering property, go to publishing a listing",
  "direction.offer.label": "Offering\nproperty",

  // --- Screen 2: the form ---------------------------------------------------------------------
  "form.title.demand": "Looking for property",
  "form.title.offer": "Offering property",
  "form.subtitle.demand": "Tell us what exactly you're looking for and what it should be like.",
  "form.subtitle.offer": "Tell us what exactly you're offering and what it is like.",
  "form.notInTelegram": "To send, open the app inside Telegram.",
  "form.ariaForm": "Application form",
  "form.label.demand": "Describe the property you are looking for",
  "form.label.offer": "Describe the property you are offering",
  "form.placeholder.demand":
    "For example:\nLooking to rent a 1+1 apartment in Batumi, 50–60 m², no higher than the 3rd floor. Considering a long-term rental up to $500 a month or a short-term one up to $50 a night.",
  "form.placeholder.offer":
    "For example:\nRenting out a 1+1 apartment in Batumi, 60 m², 12th floor, bright, with a balcony. Long-term — $700 a month, short-term — $50 a night.",
  "form.charCountA11y": "Characters: {count} of {max}.",
  "form.tagCountA11y": "Key parameters recognized: {count} of {max}.",
  "form.truncated": "The text was shortened to {max} characters.",
  "form.submit.checking": "Checking the subscription…",
  "form.submit.sending": "Sending…",
  "form.submit.sendingAria": "Sending the application...",
  "form.submit.subscribed": "I've subscribed, send",
  "form.submit.continue": "Continue",
  "form.privacy": "Your application will be processed privately",

  // --- The notice about the channel -----------------------------------------------------------
  "subscription.title": "To send, subscribe to the channel **@RealtyMatch**",
  "subscription.hint":
    "Minimize this and tap the subscribe button at the bottom of the channel. Once you've subscribed, come back here — the application will be sent automatically.",
  "subscription.openChannel": "Open the @RealtyMatch channel",
  "subscription.notFound":
    "The subscription is not found yet. Make sure you subscribed to the channel, then try again.",

  // --- Screen 3: the application is accepted --------------------------------------------------
  "success.title": "Application received!",
  "success.description.offer":
    "We've saved the details of your property and are starting to look for clients.",
  "success.description.demand": "We've saved your criteria and are already looking for matches.",
  "success.notify": "We'll notify you as soon as the first matches appear.",
  "success.skylineAlt": "Panorama of Batumi",

  // --- Screen 4: the application was not sent -------------------------------------------------
  "errorScreen.title": "Couldn't send",
  "errorScreen.fallback": "Please try again.",
  "errorScreen.retryAria": "Try sending the application again",
  "errorScreen.editAria": "Go back to editing the application",
  "errorScreen.edit": "Edit application",

  // --- Screen 5: my applications --------------------------------------------------------------
  "account.tabsLabel": "Filter of applications",
  "account.tab.active": "Active",
  "account.tab.archive": "Archive",
  "account.loading": "Loading your applications...",
  "account.loadFailed": "Couldn't load the applications",
  "account.empty.activeTitle": "No active applications",
  "account.empty.archiveTitle": "The archive is empty",
  "account.empty.activeText": "You have no active applications yet. You can create one right now.",
  "account.empty.archiveText": "You have no archived applications yet.",
  "account.newApplication": "Submit an application",

  // --- An application in the list -------------------------------------------------------------
  "status.active": "Active",
  "status.withdrawn": "Withdrawn",
  "status.expired": "Expired",
  "status.archived": "Archived",
  "status.in_progress": "In progress",
  "status.unknown": "Status unknown",
  "card.matches": "Matches: {count}",
  "card.matchesA11y": "for the application from {date}",
  "card.latest": "Latest: {time}",
  "card.withdraw": "Unsubscribe",
  "card.withdrawing": "Unsubscribing...",
  "card.withdrawAria": "Unsubscribe from the application from {date}",
  "card.withdrawingAria": "Unsubscribing from the application…",

  // --- Screen 6: the matches of an application ------------------------------------------------
  "matches.title": "Matches",
  "matches.emptyTitle": "No matches yet",
  "matches.notFoundTitle": "Application not found",
  "matches.emptyText": "As soon as a suitable option appears, we'll send it to you in Telegram.",
  "matches.notFoundText": "Go back to the list of applications and open it again.",
  "matches.toApplications": "To my applications",

  // --- A match, in the words of the bot's message ---------------------------------------------
  "match.title": "A match for your request was found!",
  "match.yourRequest": "Your request",
  "match.variant": "The option found",
  "match.openPost": "Open the original listing",
  "match.contact": "Contact",
  "match.withdraw": "Remove the request from search",
  "match.withdrawing": "Removing from search...",
  "match.withdrawn": "The request was removed from search",
  "match.withdrawingAria": "Removing the request from search…",
  "match.ariaLabel": "Match from {when}",
  "match.ariaLabelPlain": "Match",
  "match.contactAria": "Contact {who}",
  "match.author": "the author",
  "match.row.type": "Type",
  "match.row.city": "City",
  "match.row.rooms": "Rooms",
  "match.row.description": "Description",
  "match.row.reason": "Match",
  "match.row.unverified": "Could not be verified",
  "match.row.contact": "Contact",

  // --- Questions asked before withdrawing -----------------------------------------------------
  "confirm.withdrawApplication":
    "Unsubscribe from this application?\nYou will no longer receive offers for it.",
  "confirm.withdrawLead":
    "Remove the request “{request}” from search?\nYou will no longer receive offers for it.",
  "confirm.withdrawLeadNoRequest":
    "Remove this request from search?\nYou will no longer receive offers for it.",

  // --- Why something failed -------------------------------------------------------------------
  "error.rateLimited": "Too many attempts. Please wait a little and try again.",
  "error.rateLimitedSeconds": "Too many attempts. Try again in {n} s.",
  "error.rateLimitedMinutes": "Too many attempts. Try again in {n} min.",
  "error.subscriptionRequired": "To publish an application you need to subscribe to our official channel.",
  "error.serviceUnavailable":
    "The server can't reach Telegram at the moment. Please try again in a minute.",
  "error.timeout": "The server is taking too long to answer. Please try again.",
  "error.network": "Couldn't reach the server. Check your connection and try again.",
  "error.notRealty":
    "Couldn't recognize a real estate application. Try describing the property or your search criteria in more detail.",
  "error.textTooShort": "Please describe the application in more detail (at least 10 characters).",
  "error.textTooLong": "The application is longer than allowed (up to 4000 characters).",
  "error.textRequired": "Please describe your application.",
  "error.linksNotAllowed":
    "Links are not allowed in an application. Remove them and give your contact as @username.",
  "error.tooManyLeads":
    "There are too many requests in one text. Keep the most important one or split it into several applications.",
  "error.activeLimit":
    "You already have the maximum number of active applications. Unsubscribe from one in “My applications” or wait until it expires.",
  "error.dailyLimit": "The daily limit of applications is reached. Please try again tomorrow.",
  "error.duplicate":
    "You have already published this application. Change the text or unsubscribe from the earlier one.",
  "error.idempotencyConflict":
    "This application was already sent with a different text. Tap “Edit application”.",
  "error.expiredSession": "The Telegram session has expired. Please close the app and open it again.",
  "error.invalidSession": "Telegram authorization error. Open the app through the official bot.",
  "error.invalidStartParam":
    "Wrong way of opening the app. Open it with the “Submit an application” button.",
  "error.requestTooLarge": "The request is larger than allowed.",
  "error.notFound": "Application not found. Refresh the list of applications.",
  "error.processingFailed":
    "Couldn't process the application. Please try again a little later. If that doesn't help, change the text of the application.",
  "error.sendFailed": "Couldn't send the application. Please try again.",
  "error.loadApplications": "Couldn't get the list of applications. Please try again a little later.",
  "error.withdrawFailed": "Couldn't unsubscribe from the application. Please try again.",
  "validation.tooLong": "The application must not be longer than {max} characters.",
  "flow.openInTelegram": "Open the app through Telegram and try again.",
  "flow.openViaButton": "Open the app with the “Submit an application” button.",
} as const;

export default en;

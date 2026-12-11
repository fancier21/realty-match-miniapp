import type { Messages } from "../types";

/** Georgian. A draft: to be read by a native speaker before it goes to people. */
const ka: Messages = {
  // --- Common ---------------------------------------------------------------------------------
  "common.close": "დახურვა",
  "common.closeApp": "აპლიკაციის დახურვა",
  "common.retry": "ხელახლა",
  "common.reload": "გადატვირთვა",
  "common.city": "ბათუმი",
  "common.myApplications": "ჩემი განცხადებები",
  "a11y.skipToContent": "გადასვლა ძირითად შინაარსზე",

  // --- Header and navigation ------------------------------------------------------------------
  "header.region": "რეგიონი: ",
  "header.accountLabel": "ჩემი განცხადებები და ანგარიში",
  "header.languageLabel": "ენა",
  "nav.backToRole": "უკან როლის არჩევაზე",
  "nav.backToApplications": "უკან ჩემს განცხადებებზე",

  // --- The screen shown when the app itself breaks --------------------------------------------
  "crash.title": "რაღაც არასწორად წავიდა",
  "crash.description":
    "აპლიკაციას მოულოდნელი შეცდომა შეექმნა. გთხოვთ, გადატვირთეთ; რაც ვერ გააგზავნეთ, შესაძლოა არ შეინახოს.",

  // --- Screen 1: the choice of role -----------------------------------------------------------
  "direction.photoAlt": "უძრავი ქონება ბათუმში, ზღვასთან",
  "direction.title": "იპოვეთ თქვენი\nუძრავი ქონება",
  "direction.subtitle": "მყუდრო ბინები, სტილური აპარტამენტები,\nსახლები ზღვასთან და სხვა.",
  "direction.demand.aria": "ვეძებ უძრავ ქონებას, გადასვლა განცხადების შექმნაზე",
  "direction.demand.label": "ვეძებ\nუძრავ ქონებას",
  "direction.offer.aria": "ვთავაზობ უძრავ ქონებას, გადასვლა ობიექტის გამოქვეყნებაზე",
  "direction.offer.label": "ვთავაზობ\nუძრავ ქონებას",

  // --- Screen 2: the form ---------------------------------------------------------------------
  "form.title.demand": "ვეძებ უძრავ ქონებას",
  "form.title.offer": "ვთავაზობ უძრავ ქონებას",
  "form.subtitle.demand": "მოგვიყევით, კონკრეტულად რას ეძებთ და რა პარამეტრებით.",
  "form.subtitle.offer": "მოგვიყევით, კონკრეტულად რას სთავაზობთ და რა პარამეტრებით.",
  "form.notInTelegram": "გასაგზავნად გახსენით აპლიკაცია Telegram-ში.",
  "form.ariaForm": "განცხადების შექმნის ფორმა",
  "form.label.demand": "აღწერეთ საძიებელი უძრავი ქონების პარამეტრები",
  "form.label.offer": "აღწერეთ შემოთავაზებული უძრავი ქონების პარამეტრები",
  "form.placeholder.demand":
    "მაგალითად:\nვიქირავებ ბინას 1+1 ბათუმში, 50–60 მ², არაუმეტეს მე-3 სართულისა. განვიხილავ გრძელვადიან ქირაობას თვეში $500-მდე ან დღიურს დღეში $50-მდე.",
  "form.placeholder.offer":
    "მაგალითად:\nვაქირავებ ბინას 1+1 ბათუმში, 60 მ², მე-12 სართულზე, ნათელი, აივნით. გრძელვადიანად — თვეში $700, დღიურად — დღეში $50.",
  "form.charCountA11y": "სიმბოლოები: {count} / {max}.",
  "form.tagCountA11y": "ამოცნობილი საკვანძო პარამეტრები: {count} / {max}.",
  "form.truncated": "ტექსტი შემოკლდა {max} სიმბოლომდე.",
  "form.submit.checking": "ვამოწმებთ გამოწერას…",
  "form.submit.sending": "იგზავნება…",
  "form.submit.sendingAria": "განცხადება იგზავნება...",
  "form.submit.subscribed": "გამოვიწერე, გაგზავნა",
  "form.submit.continue": "გაგრძელება",
  "form.privacy": "თქვენი განცხადება დამუშავდება კონფიდენციალურად",

  // --- The notice about the channel -----------------------------------------------------------
  "subscription.title": "გასაგზავნად გამოიწერეთ არხი **@RealtyMatch**",
  "subscription.hint":
    "ჩაკეცეთ და დააჭირეთ გამოწერის ღილაკს არხის ბოლოში. გამოწერის შემდეგ დაბრუნდით აქ — განცხადება ავტომატურად გაიგზავნება.",
  "subscription.openChannel": "არხის @RealtyMatch გახსნა",
  "subscription.notFound":
    "გამოწერა ჯერ ვერ მოიძებნა. დარწმუნდით, რომ არხი გამოიწერეთ, და სცადეთ ხელახლა.",

  // --- Screen 3: the application is accepted --------------------------------------------------
  "success.title": "განცხადება მიღებულია!",
  "success.description.offer": "ობიექტის პარამეტრები შევინახეთ და ვრთავთ კლიენტების ძიებას.",
  "success.description.demand": "თქვენი კრიტერიუმები შევინახეთ და უკვე ვარჩევთ ვარიანტებს.",
  "success.notify": "პირველი დამთხვევების გამოჩენისთანავე გამოგიგზავნით შეტყობინებას.",
  "success.skylineAlt": "ბათუმის პანორამა",

  // --- Screen 4: the application was not sent -------------------------------------------------
  "errorScreen.title": "გაგზავნა ვერ მოხერხდა",
  "errorScreen.fallback": "სცადეთ ხელახლა.",
  "errorScreen.retryAria": "განცხადების გაგზავნის გამეორება",
  "errorScreen.editAria": "განცხადების რედაქტირებაზე დაბრუნება",
  "errorScreen.edit": "განცხადების შეცვლა",

  // --- Screen 5: my applications --------------------------------------------------------------
  "account.tabsLabel": "განცხადებების ფილტრი",
  "account.tab.active": "აქტიური",
  "account.tab.archive": "არქივი",
  "account.loading": "თქვენი განცხადებები იტვირთება...",
  "account.loadFailed": "განცხადებების ჩატვირთვა ვერ მოხერხდა",
  "account.empty.activeTitle": "აქტიური განცხადებები არ არის",
  "account.empty.archiveTitle": "არქივი ცარიელია",
  "account.empty.activeText": "ჯერ არ გაქვთ აქტიური განცხადებები. ახალი შეგიძლიათ ახლავე შექმნათ.",
  "account.empty.archiveText": "ჯერ არ გაქვთ დაარქივებული განცხადებები.",
  "account.newApplication": "განცხადების გაგზავნა",

  // --- An application in the list -------------------------------------------------------------
  "status.active": "აქტიური",
  "status.withdrawn": "გაუქმებული",
  "status.expired": "ვადაგასული",
  "status.archived": "დაარქივებული",
  "status.in_progress": "მუშავდება",
  "status.unknown": "სტატუსი უცნობია",
  "card.matches": "დამთხვევები: {count}",
  "card.matchesA11y": "{date}-ის განცხადებისთვის",
  "card.latest": "ბოლო: {time}",
  "card.withdraw": "გამოწერის გაუქმება",
  "card.withdrawing": "გამოწერა უქმდება...",
  "card.withdrawAria": "{date}-ის განცხადებიდან გამოწერის გაუქმება",
  "card.withdrawingAria": "განცხადებიდან გამოწერა უქმდება…",

  // --- Screen 6: the matches of an application ------------------------------------------------
  "matches.title": "დამთხვევები",
  "matches.emptyTitle": "დამთხვევები ჯერ არ არის",
  "matches.notFoundTitle": "განცხადება ვერ მოიძებნა",
  "matches.emptyText": "როგორც კი შესაფერისი ვარიანტი გამოჩნდება, Telegram-ში გამოგიგზავნით.",
  "matches.notFoundText": "დაბრუნდით განცხადებების სიაში და ხელახლა გახსენით.",
  "matches.toApplications": "ჩემს განცხადებებზე",

  // --- A match, in the words of the bot's message ---------------------------------------------
  "match.title": "თქვენს მოთხოვნაზე დამთხვევა მოიძებნა!",
  "match.yourRequest": "თქვენი მოთხოვნა",
  "match.variant": "ნაპოვნი ვარიანტი",
  "match.openPost": "ორიგინალი განცხადების გახსნა",
  "match.contact": "დაკავშირება",
  "match.withdraw": "განცხადების ძიებიდან მოხსნა",
  "match.withdrawing": "ძიებიდან იხსნება...",
  "match.withdrawn": "განცხადება ძიებიდან მოიხსნა",
  "match.withdrawingAria": "განცხადება ძიებიდან იხსნება…",
  "match.ariaLabel": "დამთხვევა: {when}",
  "match.ariaLabelPlain": "დამთხვევა",
  "match.contactAria": "დაკავშირება: {who}",
  "match.author": "ავტორი",
  "match.row.type": "ტიპი",
  "match.row.city": "ქალაქი",
  "match.row.rooms": "ოთახები",
  "match.row.description": "აღწერა",
  "match.row.reason": "დამთხვევა",
  "match.row.unverified": "ვერ შემოწმდა",
  "match.row.contact": "კონტაქტი",

  // --- Questions asked before withdrawing -----------------------------------------------------
  "confirm.withdrawApplication":
    "გაუქმდეს გამოწერა ამ განცხადებიდან?\nამის შემდეგ მასზე შეთავაზებებს აღარ მიიღებთ.",
  "confirm.withdrawLead":
    "მოიხსნას ძიებიდან მოთხოვნა „{request}“?\nამის შემდეგ მასზე შეთავაზებებს აღარ მიიღებთ.",
  "confirm.withdrawLeadNoRequest":
    "მოიხსნას ძიებიდან ეს მოთხოვნა?\nამის შემდეგ მასზე შეთავაზებებს აღარ მიიღებთ.",

  // --- Why something failed -------------------------------------------------------------------
  "error.rateLimited": "ძალიან ბევრი მცდელობა. ცოტა ხანს დაელოდეთ და სცადეთ ხელახლა.",
  "error.rateLimitedSeconds": "ძალიან ბევრი მცდელობა. სცადეთ {n} წმ-ში.",
  "error.rateLimitedMinutes": "ძალიან ბევრი მცდელობა. სცადეთ {n} წთ-ში.",
  "error.subscriptionRequired": "განცხადების გამოსაქვეყნებლად საჭიროა ჩვენი ოფიციალური არხის გამოწერა.",
  "error.serviceUnavailable":
    "სერვერს დროებით არ შეუძლია Telegram-თან დაკავშირება. სცადეთ ერთ წუთში.",
  "error.timeout": "სერვერი ძალიან დიდხანს პასუხობს. სცადეთ ხელახლა.",
  "error.network": "სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმეთ კავშირი და სცადეთ ხელახლა.",
  "error.notRealty":
    "უძრავი ქონების განცხადება ვერ ამოვიცანით. სცადეთ ობიექტის ან ძიების კრიტერიუმების უფრო დეტალურად აღწერა.",
  "error.textTooShort": "აღწერეთ განცხადება უფრო დეტალურად (მინიმუმ 10 სიმბოლო).",
  "error.textTooLong": "განცხადება აჭარბებს მაქსიმალურ სიგრძეს (4000 სიმბოლომდე).",
  "error.textRequired": "გთხოვთ, აღწერეთ თქვენი განცხადება.",
  "error.linksNotAllowed":
    "განცხადებაში ბმულები დაუშვებელია. ამოშალეთ ისინი და კონტაქტი მიუთითეთ @username სახით.",
  "error.tooManyLeads":
    "ერთ ტექსტში ძალიან ბევრი მოთხოვნაა. დატოვეთ ყველაზე მთავარი ან დაყავით რამდენიმე განცხადებად.",
  "error.activeLimit":
    "თქვენ უკვე გაქვთ აქტიური განცხადებების მაქსიმალური რაოდენობა. გააუქმეთ ერთ-ერთი განყოფილებაში „ჩემი განცხადებები“ ან დაელოდეთ ვადის გასვლას.",
  "error.dailyLimit": "განცხადებების დღიური ლიმიტი ამოიწურა. სცადეთ ხვალ.",
  "error.duplicate":
    "ასეთი განცხადება უკვე გამოქვეყნებულია. შეცვალეთ ტექსტი ან გააუქმეთ წინა განცხადება.",
  "error.idempotencyConflict":
    "ეს განცხადება უკვე გაიგზავნა სხვა ტექსტით. დააჭირეთ „განცხადების შეცვლა“.",
  "error.expiredSession": "Telegram-ის სესია ვადაგასულია. გთხოვთ, დახურეთ და ხელახლა გახსენით აპლიკაცია.",
  "error.invalidSession":
    "Telegram-ის ავტორიზაციის შეცდომა. გახსენით აპლიკაცია ოფიციალური ბოტის საშუალებით.",
  "error.invalidStartParam":
    "გაშვების არასწორი სცენარი. გახსენით აპლიკაცია ღილაკით „განცხადების გაგზავნა“.",
  "error.requestTooLarge": "მოთხოვნის ზომა დასაშვებ ზღვარს აჭარბებს.",
  "error.notFound": "განცხადება ვერ მოიძებნა. განაახლეთ განცხადებების სია.",
  "error.processingFailed":
    "განცხადების დამუშავება ვერ მოხერხდა. სცადეთ ცოტა ხნის შემდეგ. თუ არ გამოვიდა, შეცვალეთ განცხადების ტექსტი.",
  "error.sendFailed": "განცხადების გაგზავნა ვერ მოხერხდა. სცადეთ ხელახლა.",
  "error.loadApplications": "განცხადებების სიის მიღება ვერ მოხერხდა. სცადეთ ცოტა ხნის შემდეგ.",
  "error.withdrawFailed": "განცხადებიდან გამოწერის გაუქმება ვერ მოხერხდა. სცადეთ ხელახლა.",
  "validation.tooLong": "განცხადება არ უნდა აღემატებოდეს {max} სიმბოლოს.",
  "flow.openInTelegram": "გახსენით აპლიკაცია Telegram-ით და სცადეთ ხელახლა.",
  "flow.openViaButton": "გახსენით აპლიკაცია ღილაკით „განცხადების გაგზავნა“.",
};

export default ka;

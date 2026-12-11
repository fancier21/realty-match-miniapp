import type { Messages } from "../types";

const uk: Messages = {
  // --- Common ---------------------------------------------------------------------------------
  "common.close": "Закрити",
  "common.closeApp": "Закрити застосунок",
  "common.retry": "Повторити",
  "common.reload": "Перезавантажити",
  "common.city": "Батумі",
  "common.myApplications": "Мої заявки",
  "a11y.skipToContent": "Перейти до основного вмісту",

  // --- Header and navigation ------------------------------------------------------------------
  "header.region": "Регіон: ",
  "header.accountLabel": "Мої заявки та акаунт",
  "header.languageLabel": "Мова",
  "nav.backToRole": "Назад до вибору ролі",
  "nav.backToApplications": "Назад до моїх заявок",

  // --- The screen shown when the app itself breaks --------------------------------------------
  "crash.title": "Щось пішло не так",
  "crash.description":
    "Застосунок зіткнувся з несподіваною помилкою. Перезавантажте його; те, що ви не встигли надіслати, може не зберегтися.",

  // --- Screen 1: the choice of role -----------------------------------------------------------
  "direction.photoAlt": "Нерухомість у Батумі біля моря",
  "direction.title": "Знайдіть свою\nнерухомість",
  "direction.subtitle": "Затишні квартири, стильні апартаменти,\nбудинки біля моря та багато іншого.",
  "direction.demand.aria": "Шукаю нерухомість, перейти до створення заявки",
  "direction.demand.label": "Шукаю\nнерухомість",
  "direction.offer.aria": "Пропоную нерухомість, перейти до публікації об’єкта",
  "direction.offer.label": "Пропоную\nнерухомість",

  // --- Screen 2: the form ---------------------------------------------------------------------
  "form.title.demand": "Шукаю нерухомість",
  "form.title.offer": "Пропоную нерухомість",
  "form.subtitle.demand": "Розкажіть, що саме ви шукаєте і з якими параметрами.",
  "form.subtitle.offer": "Розкажіть, що саме ви пропонуєте і з якими параметрами.",
  "form.notInTelegram": "Щоб надіслати, відкрийте застосунок усередині Telegram.",
  "form.ariaForm": "Форма створення заявки",
  "form.label.demand": "Опишіть параметри пошуку нерухомості",
  "form.label.offer": "Опишіть параметри нерухомості, яку ви пропонуєте",
  "form.placeholder.demand":
    "Наприклад:\nЗніму квартиру 1+1 у Батумі, 50–60 м², не вище 3-го поверху. Розглядаю довгострокову оренду до $500 на місяць або подобову до $50 на добу.",
  "form.placeholder.offer":
    "Наприклад:\nЗдаю квартиру 1+1 у Батумі, 60 м², на 12 поверсі, світла, з балконом. Довгостроково — $700 на місяць, подобово — $50 на добу.",
  "form.charCountA11y": "Символів: {count} з {max}.",
  "form.tagCountA11y": "Розпізнано ключових параметрів: {count} з {max}.",
  "form.truncated": "Текст скорочено до {max} символів.",
  "form.submit.checking": "Перевіряємо підписку…",
  "form.submit.sending": "Надсилаємо…",
  "form.submit.sendingAria": "Надсилаємо заявку...",
  "form.submit.subscribed": "Я підписався, надіслати",
  "form.submit.continue": "Продовжити",
  "form.privacy": "Вашу заявку буде оброблено в приватному режимі",

  // --- The notice about the channel -----------------------------------------------------------
  "subscription.title": "Щоб надіслати, підпишіться на канал **@RealtyMatch**",
  "subscription.hint":
    "Згорніть застосунок і натисніть кнопку підписки внизу каналу. Після підписки поверніться сюди — заявку буде надіслано автоматично.",
  "subscription.openChannel": "Відкрити канал @RealtyMatch",
  "subscription.notFound":
    "Підписку поки не знайдено. Переконайтеся, що ви підписалися на канал, і спробуйте ще раз.",

  // --- Screen 3: the application is accepted --------------------------------------------------
  "success.title": "Заявку прийнято!",
  "success.description.offer": "Ми зберегли параметри об’єкта і підключаємо пошук клієнтів.",
  "success.description.demand": "Ми зберегли ваші критерії та вже підбираємо варіанти.",
  "success.notify": "Ми надішлемо сповіщення, щойно з’являться перші збіги.",
  "success.skylineAlt": "Панорама міста Батумі",

  // --- Screen 4: the application was not sent -------------------------------------------------
  "errorScreen.title": "Не вдалося надіслати",
  "errorScreen.fallback": "Спробуйте ще раз.",
  "errorScreen.retryAria": "Повторити надсилання заявки",
  "errorScreen.editAria": "Повернутися до редагування заявки",
  "errorScreen.edit": "Змінити заявку",

  // --- Screen 5: my applications --------------------------------------------------------------
  "account.tabsLabel": "Фільтр заявок",
  "account.tab.active": "Активні",
  "account.tab.archive": "Архів",
  "account.loading": "Завантаження ваших заявок...",
  "account.loadFailed": "Не вдалося завантажити заявки",
  "account.empty.activeTitle": "Немає активних заявок",
  "account.empty.archiveTitle": "Архів порожній",
  "account.empty.activeText": "У вас поки немає активних заявок. Ви можете створити нову просто зараз.",
  "account.empty.archiveText": "У вас поки немає архівних заявок.",
  "account.newApplication": "Подати заявку",

  // --- An application in the list -------------------------------------------------------------
  "status.active": "Активна",
  "status.withdrawn": "Відкликана",
  "status.expired": "Термін минув",
  "status.archived": "В архіві",
  "status.in_progress": "У роботі",
  "status.unknown": "Статус невідомий",
  "card.matches": "Збіги: {count}",
  "card.matchesA11y": "за заявкою від {date}",
  "card.latest": "Останній: {time}",
  "card.withdraw": "Відписатися",
  "card.withdrawing": "Відписуємося...",
  "card.withdrawAria": "Відписатися від заявки від {date}",
  "card.withdrawingAria": "Відписуємося від заявки…",

  // --- Screen 6: the matches of an application ------------------------------------------------
  "matches.title": "Збіги",
  "matches.emptyTitle": "Поки немає збігів",
  "matches.notFoundTitle": "Заявку не знайдено",
  "matches.emptyText": "Щойно з’явиться відповідний варіант, ми надішлемо його в Telegram.",
  "matches.notFoundText": "Поверніться до списку заявок і відкрийте її знову.",
  "matches.toApplications": "До моїх заявок",

  // --- A match, in the words of the bot's message ---------------------------------------------
  "match.title": "Знайдено збіг за вашим запитом!",
  "match.yourRequest": "Ваш запит",
  "match.variant": "Знайдений варіант",
  "match.openPost": "Відкрити оригінальне оголошення",
  "match.contact": "Зв’язатися",
  "match.withdraw": "Зняти заявку з пошуку",
  "match.withdrawing": "Знімаємо з пошуку...",
  "match.withdrawn": "Заявку знято з пошуку",
  "match.withdrawingAria": "Знімаємо заявку з пошуку…",
  "match.ariaLabel": "Збіг від {when}",
  "match.ariaLabelPlain": "Збіг",
  "match.contactAria": "Зв’язатися з {who}",
  "match.author": "автором",
  "match.row.type": "Тип",
  "match.row.city": "Місто",
  "match.row.rooms": "Кімнат",
  "match.row.description": "Опис",
  "match.row.reason": "Збіг",
  "match.row.unverified": "Не вдалося перевірити",
  "match.row.contact": "Контакт",

  // --- Questions asked before withdrawing -----------------------------------------------------
  "confirm.withdrawApplication":
    "Відписатися від цієї заявки?\nВи більше не отримуватимете за нею пропозицій.",
  "confirm.withdrawLead":
    "Зняти з пошуку запит «{request}»?\nВи більше не отримуватимете за ним пропозицій.",
  "confirm.withdrawLeadNoRequest":
    "Зняти з пошуку цей запит?\nВи більше не отримуватимете за ним пропозицій.",

  // --- Why something failed -------------------------------------------------------------------
  "error.rateLimited": "Забагато спроб. Зачекайте трохи й спробуйте знову.",
  "error.rateLimitedSeconds": "Забагато спроб. Повторіть через {n} с.",
  "error.rateLimitedMinutes": "Забагато спроб. Повторіть через {n} хв.",
  "error.subscriptionRequired": "Щоб опублікувати заявку, потрібно підписатися на наш офіційний канал.",
  "error.serviceUnavailable":
    "Сервер тимчасово не може зв’язатися з Telegram. Спробуйте ще раз за хвилину.",
  "error.timeout": "Сервер відповідає занадто довго. Спробуйте ще раз.",
  "error.network": "Не вдалося зв’язатися із сервером. Перевірте з’єднання та спробуйте ще раз.",
  "error.notRealty":
    "Не вдалося розпізнати заявку на нерухомість. Спробуйте докладніше описати об’єкт або критерії пошуку.",
  "error.textTooShort": "Опишіть заявку докладніше (мінімум 10 символів).",
  "error.textTooLong": "Заявка перевищує максимальну довжину (до 4000 символів).",
  "error.textRequired": "Будь ласка, опишіть вашу заявку.",
  "error.linksNotAllowed": "Посилання в заявці заборонені. Приберіть їх і вкажіть контакт у вигляді @username.",
  "error.tooManyLeads":
    "В одному тексті забагато запитів. Залиште найголовніше або розділіть на кілька заявок.",
  "error.activeLimit":
    "У вас уже максимальна кількість активних заявок. Зніміть одну з них у «Мої заявки» або дочекайтеся завершення терміну.",
  "error.dailyLimit": "Досягнуто добового ліміту заявок. Спробуйте завтра.",
  "error.duplicate": "Така заявка у вас уже опублікована. Змініть текст або зніміть попередню заявку.",
  "error.idempotencyConflict":
    "Цю заявку вже було надіслано з іншим текстом. Натисніть «Змінити заявку».",
  "error.expiredSession": "Сесія Telegram застаріла. Будь ласка, закрийте й відкрийте застосунок знову.",
  "error.invalidSession": "Помилка авторизації Telegram. Відкрийте застосунок через офіційного бота.",
  "error.invalidStartParam":
    "Неправильний сценарій запуску. Відкрийте застосунок через кнопку «Подати заявку».",
  "error.requestTooLarge": "Розмір запиту перевищує допустиму межу.",
  "error.notFound": "Заявку не знайдено. Оновіть список заявок.",
  "error.processingFailed":
    "Не вдалося обробити заявку. Спробуйте ще раз трохи пізніше. Якщо не вийде, змініть текст заявки.",
  "error.sendFailed": "Не вдалося надіслати заявку. Спробуйте ще раз.",
  "error.loadApplications": "Не вдалося отримати список заявок. Спробуйте ще раз трохи пізніше.",
  "error.withdrawFailed": "Не вдалося відписатися від заявки. Спробуйте ще раз.",
  "validation.tooLong": "Заявка не повинна бути довшою за {max} символів.",
  "flow.openInTelegram": "Відкрийте застосунок через Telegram і спробуйте ще раз.",
  "flow.openViaButton": "Відкрийте застосунок через кнопку «Подати заявку».",
};

export default uk;

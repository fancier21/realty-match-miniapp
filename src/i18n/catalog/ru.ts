import type { Messages } from "../types";

/** Russian: the words the app had before it was translated, unchanged. */
const ru: Messages = {
  // --- Common ---------------------------------------------------------------------------------
  "common.close": "Закрыть",
  "common.closeApp": "Закрыть приложение",
  "common.retry": "Повторить",
  "common.reload": "Перезагрузить",
  "common.city": "Батуми",
  "common.myApplications": "Мои заявки",
  "a11y.skipToContent": "Перейти к основному содержимому",

  // --- Header and navigation ------------------------------------------------------------------
  "header.region": "Регион: ",
  "header.accountLabel": "Мои заявки и аккаунт",
  "header.languageLabel": "Язык",
  "nav.backToRole": "Назад к выбору роли",
  "nav.backToApplications": "Назад к моим заявкам",

  // --- The screen shown when the app itself breaks --------------------------------------------
  "crash.title": "Что-то пошло не так",
  "crash.description":
    "Приложение столкнулось с неожиданной ошибкой. Перезагрузите его; то, что вы не успели отправить, может не сохраниться.",

  // --- Screen 1: the choice of role -----------------------------------------------------------
  "direction.photoAlt": "Недвижимость Батуми у моря",
  "direction.title": "Найдите свою\nнедвижимость",
  "direction.subtitle": "Уютные квартиры, стильные апартаменты,\nдома у моря и многое другое.",
  "direction.demand.aria": "Ищу недвижимость, перейти к созданию заявки",
  "direction.demand.label": "Ищу\nнедвижимость",
  "direction.offer.aria": "Предлагаю недвижимость, перейти к публикации объекта",
  "direction.offer.label": "Предлагаю\nнедвижимость",

  // --- Screen 2: the form ---------------------------------------------------------------------
  "form.title.demand": "Ищу недвижимость",
  "form.title.offer": "Предлагаю недвижимость",
  "form.subtitle.demand": "Расскажите, что именно вы ищете и в каких параметрах.",
  "form.subtitle.offer": "Расскажите, что именно вы предлагаете и в каких параметрах.",
  "form.notInTelegram": "Для отправки откройте приложение внутри Telegram.",
  "form.ariaForm": "Форма создания заявки",
  "form.label.demand": "Опишите параметры поиска недвижимости",
  "form.label.offer": "Опишите параметры предлагаемой недвижимости",
  "form.placeholder.demand":
    "Например:\nСниму квартиру 1+1 в Батуми, 50–60 м², не выше 3-го этажа. Рассматриваю долгосрочную аренду до $500 в месяц или посуточную до $50 в сутки.",
  "form.placeholder.offer":
    "Например:\nСдаю квартиру 1+1 в Батуми, 60 м², на 12 этаже, светлая, с балконом. Долгосрочно — $700 в месяц, посуточно — $50 в сутки.",
  "form.charCountA11y": "Символов: {count} из {max}.",
  "form.tagCountA11y": "Распознано ключевых параметров: {count} из {max}.",
  "form.truncated": "Текст сокращён до {max} символов.",
  "form.submit.checking": "Проверяем подписку…",
  "form.submit.sending": "Отправляем…",
  "form.submit.sendingAria": "Отправляем заявку...",
  "form.submit.subscribed": "Я подписался, отправить",
  "form.submit.continue": "Продолжить",
  "form.privacy": "Ваша заявка будет обработана в приватном режиме",

  // --- The notice about the channel -----------------------------------------------------------
  "subscription.title": "Для отправки подпишитесь на канал **@RealtyMatch**",
  "subscription.hint":
    "Свернуть и нажать **«Подписаться»** внизу канала. После подписки вернитесь сюда — заявка отправится автоматически.",
  "subscription.openChannel": "Открыть канал @RealtyMatch",
  "subscription.notFound":
    "Подписка пока не найдена. Убедитесь, что вы нажали «Подписаться» в канале, и попробуйте снова.",

  // --- Screen 3: the application is accepted --------------------------------------------------
  "success.title": "Заявка принята!",
  "success.description.offer": "Мы сохранили параметры объекта и подключаем поиск клиентов.",
  "success.description.demand": "Мы сохранили ваши критерии и уже ведём подбор.",
  "success.notify": "Мы пришлём уведомление, как только появятся первые совпадения.",
  "success.skylineAlt": "Панорама города Батуми",

  // --- Screen 4: the application was not sent -------------------------------------------------
  "errorScreen.title": "Не получилось отправить",
  "errorScreen.fallback": "Попробуйте ещё раз.",
  "errorScreen.retryAria": "Повторить отправку заявки",
  "errorScreen.editAria": "Вернуться к редактированию заявки",
  "errorScreen.edit": "Изменить заявку",

  // --- Screen 5: my applications --------------------------------------------------------------
  "account.tabsLabel": "Фильтр заявок",
  "account.tab.active": "Активные",
  "account.tab.archive": "Архив",
  "account.loading": "Загрузка ваших заявок...",
  "account.loadFailed": "Не удалось загрузить заявки",
  "account.empty.activeTitle": "Нет активных заявок",
  "account.empty.archiveTitle": "Архив пуст",
  "account.empty.activeText": "У вас пока нет активных заявок. Вы можете создать новую прямо сейчас.",
  "account.empty.archiveText": "У вас пока нет архивных заявок.",
  "account.newApplication": "Подать заявку",

  // --- An application in the list -------------------------------------------------------------
  "status.active": "Активна",
  "status.withdrawn": "Отозвана",
  "status.expired": "Истекла",
  "status.archived": "В архиве",
  "status.in_progress": "В работе",
  "status.unknown": "Статус неизвестен",
  "card.matches": "Совпадения: {count}",
  "card.matchesA11y": "по заявке от {date}",
  "card.latest": "Последнее: {time}",
  "card.withdraw": "Отписаться",
  "card.withdrawing": "Отписываемся...",
  "card.withdrawAria": "Отписаться от заявки от {date}",
  "card.withdrawingAria": "Отписываемся от заявки…",

  // --- Screen 6: the matches of an application ------------------------------------------------
  "matches.title": "Совпадения",
  "matches.emptyTitle": "Пока нет совпадений",
  "matches.notFoundTitle": "Заявка не найдена",
  "matches.emptyText": "Как только появится подходящий вариант, мы пришлём его в Telegram.",
  "matches.notFoundText": "Вернитесь к списку заявок и откройте её снова.",
  "matches.toApplications": "К моим заявкам",

  // --- A match, in the words of the bot's message ---------------------------------------------
  "match.title": "Найден мэтч по вашему запросу!",
  "match.yourRequest": "Ваш запрос",
  "match.variant": "Найденный вариант",
  "match.openPost": "Открыть исходное объявление",
  "match.contact": "Связаться",
  "match.withdraw": "Снять заявку с поиска",
  "match.withdrawing": "Снимаем с поиска...",
  "match.withdrawn": "Заявка снята с поиска",
  "match.withdrawingAria": "Снимаем заявку с поиска…",
  "match.ariaLabel": "Совпадение от {when}",
  "match.ariaLabelPlain": "Совпадение",
  "match.contactAria": "Связаться с {who}",
  "match.author": "автором",
  "match.row.type": "Тип",
  "match.row.city": "Город",
  "match.row.rooms": "Комнат",
  "match.row.description": "Описание",
  "match.row.reason": "Совпадение",
  "match.row.unverified": "Не удалось проверить",
  "match.row.contact": "Контакт",

  // --- Questions asked before withdrawing -----------------------------------------------------
  "confirm.withdrawApplication":
    "Отписаться от этой заявки?\nВы больше не будете получать по ней предложения.",
  "confirm.withdrawLead":
    "Снять с поиска запрос «{request}»?\nВы больше не будете получать по нему предложения.",
  "confirm.withdrawLeadNoRequest":
    "Снять с поиска этот запрос?\nВы больше не будете получать по нему предложения.",

  // --- Why something failed -------------------------------------------------------------------
  "error.rateLimited": "Слишком много попыток. Подождите немного и попробуйте снова.",
  "error.rateLimitedSeconds": "Слишком много попыток. Повторите через {n} с.",
  "error.rateLimitedMinutes": "Слишком много попыток. Повторите через {n} мин.",
  "error.subscriptionRequired": "Для публикации заявки необходимо подписаться на наш официальный канал.",
  "error.serviceUnavailable":
    "Сервер временно не может связаться с Telegram. Попробуйте ещё раз через минуту.",
  "error.timeout": "Сервер отвечает слишком долго. Попробуйте ещё раз.",
  "error.network": "Не удалось связаться с сервером. Проверьте соединение и попробуйте ещё раз.",
  "error.notRealty":
    "Не удалось распознать заявку на недвижимость. Попробуйте подробнее описать объект или критерии поиска.",
  "error.textTooShort": "Опишите заявку подробнее (минимум 10 символов).",
  "error.textTooLong": "Заявка превышает максимальную длину (до 4000 символов).",
  "error.textRequired": "Пожалуйста, опишите вашу заявку.",
  "error.linksNotAllowed": "Ссылки в заявке нельзя. Уберите их и укажите контакт в виде @username.",
  "error.tooManyLeads":
    "В одном тексте слишком много запросов. Оставьте самое главное или разделите на несколько заявок.",
  "error.activeLimit":
    "У вас уже максимальное число активных заявок. Снимите одну из них в «Мои заявки» или дождитесь окончания срока.",
  "error.dailyLimit": "Достигнут суточный лимит заявок. Попробуйте завтра.",
  "error.duplicate": "Такая заявка у вас уже опубликована. Измените текст или снимите прежнюю заявку.",
  "error.idempotencyConflict":
    "Эта заявка уже была отправлена с другим текстом. Нажмите «Изменить заявку».",
  "error.expiredSession": "Сессия Telegram устарела. Пожалуйста, закройте и откройте приложение снова.",
  "error.invalidSession": "Ошибка авторизации Telegram. Откройте приложение через официальный бот.",
  "error.invalidStartParam":
    "Неверный сценарий запуска. Откройте приложение через кнопку «Подать заявку».",
  "error.requestTooLarge": "Размер запроса превышает допустимый предел.",
  "error.notFound": "Заявка не найдена. Обновите список заявок.",
  "error.processingFailed":
    "Не удалось обработать заявку. Попробуйте ещё раз немного позже. Если не получится, измените текст заявки.",
  "error.sendFailed": "Не удалось отправить заявку. Попробуйте ещё раз.",
  "error.loadApplications": "Не удалось получить список заявок. Попробуйте ещё раз немного позже.",
  "error.withdrawFailed": "Не удалось отписаться от заявки. Попробуйте ещё раз.",
  "validation.tooLong": "Заявка не должна быть длиннее {max} символов.",
  "flow.openInTelegram": "Откройте приложение через Telegram и попробуйте ещё раз.",
  "flow.openViaButton": "Откройте приложение через кнопку «Подать заявку».",
};

export default ru;

# срезAI для OpenClaw (@srezai-web-search/openclaw-plugin)

Плагин-провайдер веб-поиска: подключает **srezai** к OpenClaw так же, как устроены
официальные `@openclaw/tavily-plugin`, `@openclaw/brave-plugin`,
`@openclaw/parallel-plugin`. После установки поисковые вызовы агента могут идти
через срезAI — с сильным покрытием рунета, ссылками на источники и оплатой в рублях.

## Установка

```bash
openclaw plugins install clawhub:@srezai-web-search/openclaw-plugin
# или напрямую из npm (пакет без scope, тот же код):
openclaw plugins install npm:openclaw-srezai-plugin
```

Перезапустите Gateway после установки/обновления.

## Ключ

Нужен ключ srezai (`srz_live_…`) — без него провайдер не работает:

- переменная окружения `SREZAI_API_KEY` у Gateway, **или**
- конфиг плагина `plugins.entries.srezai.config.webSearch.apiKey`.

Ключ и баланс: https://srezai.ru/ (кабинет), документация: https://srezai.ru/docs/skills.

## Что даёт

- `web_search` через срезAI: RU + глобальный веб, `language`, `country`,
  `time_range`, `include_domains`/`exclude_domains`, `depth` (flash/auto), `excerpts`.
- В результатах: заголовок, URL, сниппет с источниками — пригодно для цитирования.
- Биллинг: 1 кредит за запрос (0,10 ₽), баланс и лимиты — в кабинете.

## Конфигурация

```jsonc
{
  "plugins": {
    "entries": {
      "srezai": {
        "config": {
          "webSearch": {
            "apiKey": "srz_live_…",
            "baseUrl": "https://srezai.ru"
          }
        }
      }
    }
  }
}
```

`baseUrl` — только для self-hosted/совместимого контура.

## Ограничения

- Пробный режим без ключа (25 запросов/сутки) в плагине не используется: провайдер
  требует ключ, как и официальные провайдеры.
- Плагин регистрирует только провайдер поиска; чтение страниц и проверка фактов
  доступны через [навыки srezai](https://clawhub.ai/srezai-web-search).

MIT-0.

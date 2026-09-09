# Компоненты — классификация и внутренности

Мейнтейнерский документ. Разбираем по очереди, компонент за компонентом:
классификация по Atomic, публичный API, как устроено внутри, известные баги.

Консьюмерская дока (как пользоваться, таблицы пропсов) — в корневом `README.md`.
Рабочие примеры — в `playground/demos/`.

## Легенда

| Уровень | Критерий |
|---|---|
| **atom** | самодостаточный примитив, не собирается из других компонентов кита |
| **molecule** | имеет свой под-компонент / композабл, но не композит atoms/organisms |
| **organism** | собирается из atoms/molecules (таблицы, формы, составные модалки) |
| **lib** | не компонент: композаблы, маски, хелперы |

Статус: `✅ разобран` · `🔲 не начат` · `⚠️ есть вопросы`

---

## alert — molecule ✅

**Путь:** `src/molecules/alert/`
**Публичный API:** `BcAlertContainer`, `useBcAlert`, `AlertType`, `AlertPosition`, `AlertItem`, `AlertOptions`, `BcAlertContainerProps`

### Состав

| Файл | Роль |
|---|---|
| `BcAlertContainer.vue` | публичный. `<Teleport to="body">`, `position: fixed`, рендерит список `BcAlertItem` в `TransitionGroup` |
| `BcAlertItem.vue` | **приватный** (убран из экспорта). Одна карточка, progress-bar, пауза/резюм на hover через события |
| `useBcAlert.ts` | композабл с императивным API + единственный `setTimeout` закрытия (`timers` Map) |
| `types/` | `BcAlert.types.ts` (интерфейсы) + `enums.ts` — `AlertType`/`AlertPosition` как `as const` + union'ы `AlertTypeU`/`AlertPositionU` |

### Пример использования

```vue
<!-- App.vue — контейнер монтируется ОДИН раз на всё приложение -->
<script setup lang="ts">
import { BcAlertContainer, AlertPosition } from '@bibizyanki/bc-vue-ui'
</script>

<template>
  <BcAlertContainer :position="AlertPosition.TOP_RIGHT" :max-alerts="5" />
  <RouterView />
</template>
```

```ts
// любой компонент / composable / стор — состояние синглтон, контейнер уже смонтирован
import { useBcAlert } from '@bibizyanki/bc-vue-ui'

const alert = useBcAlert()

alert.success('Сохранено')
alert.error('Не удалось загрузить', { subMessage: 'Проверьте соединение' })
alert.warning('Сессия истекает через 2 минуты', { duration: 10000 })

// висит до ручного закрытия + удаляем по id
const id = alert.info('Идёт синхронизация…', { persistent: true })
// ...по завершении:
alert.remove(id)
```

```ts
// внутри кита так делает useBcFileUpload — просто импортит композабл
import { useBcAlert } from '../../molecules/alert'
const bcAlert = useBcAlert()
bcAlert.error('Файл слишком большой')
```

### useBcAlert — как устроено

- `alerts` (`ref<AlertItem[]>`) и `timers` (`Map`) объявлены **на уровне модуля** — синглтон, общий для всех вызовов `useBcAlert()`. Поэтому `<BcAlertContainer/>` монтируется один раз, а `success()/error()/...` зовутся откуда угодно.
- `add(type, message, options)` → `id = crypto.randomUUID()`, пушит в `alerts`, при `!persistent` заводит `setTimeout` в `timers`. Возвращает `id`.
- При переполнении `MAX_ALERTS = 5` удаляется самый старый (`alerts.value[0]`).
- `DEFAULT_DURATION = 5000`.
- Шортхенды `success/error/warning/info` — обёртки над `add(AlertType.X, ...)`.
- `pause(id)` = `clearTimer(id)`; `resume(id, remaining)` = `startTimer(id, remaining)`. Вызываются контейнером по событиям `@pause` / `@resume` от `BcAlertItem`, не для внешнего вызова.
- `remove(id)`, `clearAll()`, computed `count`, `hasAlerts`.

### AlertOptions

| поле | дефолт | смысл |
|---|---|---|
| `duration` | `5000` | мс до авто-закрытия |
| `persistent` | `false` | таймер не заводится, progress-bar скрыт, только ручное закрытие |
| `subMessage` | — | вторая строка в карточке |

### BcAlertContainerProps

| проп | дефолт | смысл |
|---|---|---|
| `position` | `AlertPosition.TOP_RIGHT` | угол экрана (4 варианта) |
| `maxAlerts` | `5` | сколько последних показывать (`alerts.slice(-maxAlerts)`) |

Двойное ограничение: `MAX_ALERTS=5` в композабле режет хранилище, `maxAlerts` в контейнере режет отображение.

### BcAlertItem — таймер

- `setTimeout` закрытия целиком в `useBcAlert` (`timers` Map). Item сам таймер не держит.
- `onMounted` — `startTime = Date.now()` (если не `persistent`), как якорь для расчёта остатка.
- `pauseTimer()` (mouseenter) — `remaining -= Date.now() - startTime`, `emit('pause', id)` → контейнер → `useBcAlert.pause(id)` (`clearTimer`).
- `resumeTimer()` (mouseleave) — `startTime = Date.now()`, `emit('resume', id, remaining)` → контейнер → `useBcAlert.resume(id, remaining)` (`startTimer`).
- progress-bar — CSS-анимация `bc-alert-shrink`, `animation-play-state` привязан к `paused`.
- Кнопка закрытия — `:aria-label="t('bc.alert.close')"` (ключ в `ru`/`kk`); сообщения `message`/`subMessage` через `t()` не проходят, локализуются вызывающим.

### CSS-переменные

Значения через `var(--bc-alert-*, <fallback>)`. Контейнер телепортится в `<body>` —
переопределять на `:root` / `html` / `body` / в глобальном стайлшите хоста, **не** на локальной обёртке.

| Группа | Переменные (fallback) |
|---|---|
| Карточка | `--bc-alert-bg` (`#fff`), `--bc-alert-shadow`, `--bc-alert-gap` (`12px`), `--bc-alert-padding` (`16px`), `--bc-alert-radius` (`16px`), `--bc-alert-min-width`/`--bc-alert-max-width`/`--bc-alert-min-height` (`320`/`420`/`72px`) |
| Акцент по типу | `--bc-alert-accent-success`/`-error`/`-warning`/`-info` (`#22c55e`/`#ef4444`/`#f59e0b`/`#3b82f6`), `--bc-alert-accent` (общий), `--bc-alert-border-width` (`4px`) |
| Иконка | `--bc-alert-icon-size` (`28px`), `--bc-alert-icon-font-size` (`14px`), `--bc-alert-icon-glyph-color` (`#fff`) |
| Текст | `--bc-alert-message-color` (`#1f2937`), `--bc-alert-message-size` (`1rem`), `--bc-alert-message-line-height` (`1.4`), `--bc-alert-sub-color` (`#4B5563`) |
| Кнопка × | `--bc-alert-close-color` (`#9ca3af`), `--bc-alert-close-hover-color` (`#374151`), `--bc-alert-close-size` (`14px`) |
| Progress-bar | `--bc-alert-progress-height` (`3px`), `--bc-alert-progress-track` (`rgba(0,0,0,.05)`), `--bc-alert-progress-color` (`currentColor`) |
| Контейнер | `--bc-alert-z` (`9999`), `--bc-alert-container-gap` (`10px`), `--bc-alert-container-padding` (`16px`), `--bc-alert-offset-x`/`-y` (`0`), `--bc-alert-enter-duration`/`-leave-duration`/`-move-duration` (`.3s`/`.25s`/`.3s`), `--bc-alert-slide-from` (`100%`) |

### Заметки

- `dark`-режима нет — дефолты светлые, но всё перекрашивается через переменные выше.

---

## button — atom ✅

**Путь:** `src/atoms/button/`
**Публичный API:** `BcBtn`, `BcIconBtn`, `BcDotsBtn`

`BcIconBtn` и `BcDotsBtn` оборачивают `BcBtn`, но это тонкие стиле-/layout-варианты,
не составные компоненты — уровень atom.
Приватная кнопка `src/utils/modal/ui/ModalCloseBtn.vue` (крестик модалки) не экспортируется.

### Состав

| Файл | Экспорт | Роль |
|---|---|---|
| `Btn.vue` | `BcBtn` | базовая `<button>` со состояниями `loading` / `isNotAllowed` |
| `BcIconBtn.vue` | `BcIconBtn` | `BcBtn` + слот `icon`, позиция иконки и gap через CSS-vars |
| `BcDotsBtn.vue` | `BcDotsBtn` | `BcBtn` в виде кнопки-«три точки» (`::before` / `::after` / `div`) |
| `common.type.ts` | — | `BaseButtonProps`, `LoadingMode` |

### Пример использования

```vue
<script setup lang="ts">
import { BcBtn, BcIconBtn, BcDotsBtn } from '@bibizyanki/bc-vue-ui'
import { PlusIcon } from '@heroicons/vue/24/outline'
</script>

<template>
  <BcBtn :loading="saving" loading-mode="replace" @click="save">Сохранить</BcBtn>
  <BcBtn :is-not-allowed="!canEdit" @click="edit">Редактировать</BcBtn>

  <BcIconBtn :icon-size="20" :gap="8" icon-position="left" @click="add">
    <template #icon><PlusIcon /></template>
    Добавить
  </BcIconBtn>

  <BcDotsBtn @click="openMenu" />
</template>
```

### BaseButtonProps

| проп | тип | смысл |
|---|---|---|
| `isNotAllowed` | `boolean` | визуальная блокировка (серый) + JS-guard клика; `disabled` **не** ставится |
| `loading` | `boolean` | спиннер + `disabled` + `pointer-events: none` |
| `loadingMode` | `'replace' \| 'inline'` | `replace` (дефолт) — спиннер вместо контента; `inline` — спиннер + контент |

### BcBtn — как устроено

- `handleClick`: при `isNotAllowed` или `loading` → `preventDefault()` + `stopImmediatePropagation()`. Гасит обработчик родителя за счёт того, что внутренний listener в шаблоне регистрируется раньше, чем `@click` родителя, прилетающий fallthrough'ом на тот же `<button>`. Работает, пока `<button>` — единственный корень.
- `:disabled="loading"` — только на время загрузки. `isNotAllowed` оставляет кнопку в DOM активной и фокусируемой (блок визуальный + JS).
- Базовых стилей (фон / рамка / радиус) нет — приходят из хоста / `bibizyanki_utils.css`. `.btn-not-allowed` перебивает через `!important`.
- Спиннер — CSS `.btn-spinner` + `@keyframes btn-spin`.

### BcIconBtn — как устроено

- Пропы: `iconSize` (`number` → px), `iconPosition` (`left` / `right` / `top` / `bottom` → `flex-direction`), `gap`.
- CSS-vars `--icon-size`, `--icon-gap`; размер иконки — `:deep(svg/img) { …!important }`.
- `v-if="slots.default"` на `.content` — пустой span съедал бы `gap` и сдвигал иконку у icon-only кнопок (есть комментарий в коде).

### BcDotsBtn — как устроено

- `<bc-btn v-bind="props">` — пробрасывает `BaseButtonProps` внутрь.
- Три точки: `::before` (top 30 %), `div:first-child` (center), `::after` (top 70 %).
- CSS-vars: `--w`, `--h`, `--brd-radius`, `--bg-cl`, `--brd-cl`, `--dot-w`, `--dot-h`, `--dot-cl`.
- `defineOptions({ name: 'BcDotsBtn' })`.

### Известные баги / вопросы

- ⚠️ `BcIconBtn` **не пробрасывает** `BaseButtonProps` во внутренний `BcBtn` (`<bc-btn>` без `v-bind`). `<BcIconBtn loading>` не покажет спиннер и не заблокирует клик. `BcDotsBtn` пробрасывает, `BcIconBtn` — нет, расхождение.
- ⚠️ `isNotAllowed` не ставит `disabled` — для a11y спорно: кнопка выглядит выключенной, но остаётся в tab-порядке (клик гасится в `handleClick`).
- Click-guard в `BcBtn` завязан на порядок слушателей + fallthrough — сломается, если у `Btn.vue` появится обёртка вокруг `<button>` (перестанет быть единственным корнем).
- `Btn.vue`: `<script lang="ts" setup>` вместо `<script setup lang="ts">` как в остальных — косметика.
- `variant` пропа нет (в `BcDotsBtn` закомментирован) — цветовые варианты кнопок целиком на стороне хоста.

---

## Следующие

<!-- добавлять по мере разбора -->

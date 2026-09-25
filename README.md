# @bibizyanki/bc-vue-ui

Библиотека переиспользуемых Vue 3 UI-компонентов. Разработана для быстрой сборки интерфейсов в проектах на Vue 3 + TypeScript.

## Почему стоит использовать

- **Единый UI-кит** — все базовые элементы (кнопки, инпуты, модалки, таблицы, формы) собраны в одном месте и выдержаны в одном стиле
- **Готовая валидация** — инпуты из коробки поддерживают required, minLen, maxLen, email, маски ввода (телефон, anydesk и т.д.)
- **Динамические формы** — генерация форм из схемы (`BcFormCreate`) без ручной вёрстки каждого поля
- **i18n из коробки** — встроенные переводы (ru, kk) регистрируются автоматически, легко добавить новый язык
- **CSS-утилиты** — набор готовых классов для flex-раскладки, отступов, типографики, цветов — без зависимости от Tailwind
- **TypeScript** — полная типизация пропсов, событий, expose-методов
- **SSR-совместимость** — компоненты безопасны для Nuxt 3 SSR
- **Независимый пакет** — отдельный git-репо, подключается к любому Vue 3 / Nuxt 3 проекту

---

## Установка — Vue 3

### 1. Клонировать пакет

```bash
mkdir -p packages
git clone <bc-vue-ui-repo-url> packages/bc-vue-ui
```

### 2. package.json

```json
{
  "dependencies": {
    "@bibizyanki/bc-vue-ui": "file:./packages/bc-vue-ui"
  }
}
```

### 3. vite.config.ts

Кит отдаёт свой интеграционный плагин — добавь его в `plugins`. Он ставит `resolve.dedupe`
для общих пиров (`vue`, `vue-i18n`, `@heroicons/vue` — один инстанс на всех) и исключает кит
из `optimizeDeps` (потребляется как исходник, префбандл ломает `.vue`).

```ts
import vue from '@vitejs/plugin-vue'
import { bcVueUi } from '@bibizyanki/bc-vue-ui/vite'

export default defineConfig({
  plugins: [vue(), bcVueUi()],
})
```

`bcVueUi({ ssr: true })` — под Nuxt / vite-ssr (не выносить кит во `ssr.external`).
Любое поле переопределяется своим `mergeConfig` поверх.

### 4. tsconfig.app.json

Ссылайся на entry кита, **не глобь** его — иначе TS потащит `playground/` и `tests/`.

```jsonc
{
  "include": ["src", "packages/bc-vue-ui/index.ts"],
  "compilerOptions": {
    "paths": {
      "@bibizyanki/bc-vue-ui": ["./packages/bc-vue-ui/index.ts"]
    }
  }
}
```

### 5. main.ts

`initBcUi()` — `async`, сам подгружает CSS кита. Вызывать **до** `app.mount()`.

```ts
import i18n from './i18n'
import { initBcUi } from '@bibizyanki/bc-vue-ui'

const app = createApp(App)
app.use(i18n)

await initBcUi({ i18n })   // грузит theme.css + bibizyanki_utils.css (+ reset.css, если не отключить)
app.mount('#app')
```

> Ручные `import '.../assets/css/*.css'` больше не нужны — `initBcUi()` грузит их сам.

### 6. .gitignore

```gitignore
/packages/bc-vue-ui/
```

### 7. Установить зависимости

```bash
npm install
```

---

## Установка — Nuxt 3

### 1. Клонировать пакет

```bash
mkdir -p packages
git clone <bc-vue-ui-repo-url> packages/bc-vue-ui
```

### 2. nuxt.config.ts

```ts
import { bcVueUi } from '@bibizyanki/bc-vue-ui/vite'

export default defineNuxtConfig({
  alias: {
    '@bibizyanki/bc-vue-ui': './packages/bc-vue-ui',
  },
  vite: {
    plugins: [bcVueUi({ ssr: true })],
  },
})
```

CSS кита грузит `initBcUi()` — ручные `css: [...]` не нужны.

### 3. plugins/bc-ui.ts

```ts
import { initBcUi } from '@bibizyanki/bc-vue-ui'

export default defineNuxtPlugin(async (nuxtApp) => {
  await initBcUi({ i18n: nuxtApp.$i18n as any })
})
```

### 4. .gitignore

```gitignore
/packages/bc-vue-ui/
```

---

## Зависимости (peer dependencies)

| Пакет | Версия | Зачем |
|-------|--------|-------|
| `vue` | ^3.5.0 | Фреймворк — компоненты написаны на Vue 3 Composition API |
| `vue-i18n` | ^11.0.0 | Локализация — тексты компонентов идут через `t()` |
| `@heroicons/vue` | ^2.0.0 | Иконки — используются внутри кнопок, алертов, модалок |

Эти пакеты должны быть установлены в основном проекте.

---

## Инициализация

```ts
import { initBcUi } from '@bibizyanki/bc-vue-ui'

await initBcUi({ i18n })
```

`initBcUi()` — **`async`**. Вызывать один раз, **до** `app.use(router)` / `app.mount()`. Делает:
- Подгружает CSS кита: `theme.css` + `bibizyanki_utils.css` всегда, `reset.css` — если не передать `cssUseReset: false`
- Сохраняет ссылку на `t()` для внутреннего использования компонентами
- Регистрирует встроенные переводы (ru, kk) под namespace `bc` через `mergeLocaleMessage`

Все компоненты используют `t()` через единую точку — `src/core/i18n/`. Пакет не импортирует ничего из хост-проекта.

Если `initBcUi()` не вызван (или вызван без `await` уже после `mount`) — компоненты покажут сырые ключи переводов и предупреждение в консоли.

### Темизация

Токены темы — в `src/assets/css/theme.css` (только `:root`). Конвенция: `--cl-*` для цветов, `--bg-*` для фонов (не `--color-*`). Переопределяй у себя на `:root`/`html`/`body`:

```css
:root {
  --cl-primary: #4769F2;
  --cl-danger:  #DC2626;
}
```

Тонкая настройка компонентов — через `--bc-<компонент>-*` (см. таблицы в каталоге).

---

## Локализация (i18n)

### Встроенные языки

Русский и казахский регистрируются автоматически при вызове `initBcUi({ i18n })`. Ничего делать не нужно.

### Переопределение встроенных переводов

Хост-проект может переопределить любой ключ — свои переводы мержатся поверх встроенных:

```ts
// src/i18n/locales/ru.ts
export default {
  bc: {
    validation: { required: 'Моя версия текста' }, // переопределит
  },
  // остальные переводы проекта...
}
```

### Добавление нового языка

1. Берёшь `bcRu` как шаблон — видишь все ключи
2. Переводишь
3. Передаёшь в `initBcUi` через `locales`

```ts
import { initBcUi, bcRu } from '@bibizyanki/bc-vue-ui'

// Перевёл все ключи из bcRu на французский
const bcFr = {
  validation: { required: 'Champ obligatoire', minLen: 'Longueur minimale — {len}', ... },
  dropdown: { placeholder: 'Sélectionner', notSelected: 'Non sélectionné' },
  // ...
}

initBcUi({
  i18n,
  locales: {
    fr: bcFr,
    en: bcEn, // сколько угодно языков
  }
})
```

### Переключение языка

Стандартный механизм `vue-i18n`:

```ts
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
locale.value = 'kk' // казахский
locale.value = 'ru' // русский
locale.value = 'fr' // французский (если добавили)
```

Все компоненты автоматически обновят свои тексты.

### Ключи локализации

| Раздел | Ключи |
|--------|-------|
| `bc.validation` | required, minLen, maxLen, equalLength, email, requiredSelect, unsupportedFormat, fileTooLarge |
| `bc.dropdown` | placeholder, notSelected |
| `bc.multiSelect` | placeholder, search, selectAll, deselectAll, notFound, min |
| `bc.emptyPlaceholder` | title, subtitle |
| `bc.fileUpload` | dragText, attach, maxFileSize, fileCount |
| `bc.confirmModal` | title, message, confirm, cancel |
| `bc.detailList` | edit, cancel, save |
| `bc.formCreate` | submit |
| `bc.formModal` | title, submit |
| `bc.table` | rangeOf, show, records |

---

## Использование

Все компоненты, типы, маски, enums доступны через один импорт:

```ts
import {
  BcInput, BcBtn, BcIconBtn, BcDotsBtn,
  BcDropdown, BcMultiSelect, BcCheckbox,
  Modal, EModalVariant,
  BcTooltip,
  BcCopyWrapper, BcCopyWrapperPosition,
  BcTable, BcConfirmModal, BcDetailList,
  BcLabelList,
  BcRecordList,
  BcFormCreate, BcFormModal,
  BcFileUpload, FileAccept,
  BcText, BcEmptyPlaceholder, BcBooleanIndicator,
  Skeleton, BcTabs, BcPagination,
  BcAlertContainer,
  phoneKzMask, anyDeskMask, createMask,
} from '@bibizyanki/bc-vue-ui'

import type {
  ModalExpose, BcFileUploadExpose, BcConfirmModalExpose,
  BcTooltipProps,
  BcCopyWrapperProps,
  LabelListField,
  ColumnDef,
} from '@bibizyanki/bc-vue-ui'
```

---

## Структура пакета

Atomic Design. Слои `atoms` / `molecules` / `organisms` делятся на семантические группы (`form`,
`overlay`, `navigation`, `data-display`, `feedback`, `action`, `behavior`); имена групп намеренно
повторяются между слоями. Папки — kebab-case.

```
src/
├── core/        — initBcUi() + BcUiConfig ; core/i18n/ (внутренний t(), ru/kk)
├── lib/         — composables/ (useFieldError, useActiveDescendant, createKeyMap, storage, …)
│                  helpers/ (debounce, boolean) · scroll/ (BcScrollObserver)
├── atoms/       — один неделимый контрол, не рендерит другие Bc*
│   ├── action/(button)  form/(checkbox, toggle)
│   ├── data-display/(icon, img, text, boolean-indicator)
│   ├── navigation/(pagination)
│   └── feedback/(copy, tooltip, skeleton, empty-placeholder)
├── molecules/   — композит атомов или самодостаточный функциональный блок
│   ├── form/(input, textarea, dropdown, multi-select)
│   ├── overlay/(modal)  navigation/(tabs)  feedback/(alert)
├── organisms/   — составные фичи (бывший src/widgets/)
│   ├── form/(form-create, file-upload)
│   ├── overlay/(confirm-modal, stepper-modal, modal-list)
│   ├── data-display/(data-table, detail-list, label-list, record-list)
│   └── navigation/(vertical-tabs)
└── assets/css/  — reset.css · bibizyanki_utils.css · theme.css
```

Публичный API плоский: всё (компоненты, типы, маски, enums) — из одного
`import { X } from '@bibizyanki/bc-vue-ui'`, без глубоких путей.

Удалено при переезде на Atomic: `BcEditableField`, `BcFormContainer`/`BcFormRow`/`BcFormB`/
`BcFormBGroup`, Skeleton-пресеты (`SkeletonAvatar`/`Text`/`Image`/`Badge`), `SkeletonGroup`, `BcScrollArea`.

## Тесты

Vitest + happy-dom. `tests/` зеркалит `src/`.

```bash
npm run test        # watch
npm run test:run    # один прогон (CI)
npm run test:cov    # + отчёт покрытия
```

CI (`.github/workflows/ci.yml`): на push/PR → `typecheck` + `test:run`.

---

## Каталог компонентов

### Кнопки

#### `Btn` (BcBtn)
Базовая кнопка с поддержкой загрузки.

```vue
<BcBtn :loading="isSaving" loading-mode="replace">Сохранить</BcBtn>
<BcBtn :is-not-allowed="!canEdit">Редактировать</BcBtn>
```

| Проп | Тип | Описание |
|------|-----|----------|
| `loading` | `boolean` | Показать спиннер |
| `loadingMode` | `'replace' \| 'inline'` | Заменить текст спиннером или показать рядом |
| `isNotAllowed` | `boolean` | Заблокировать кнопку |

#### `BcIconBtn`
Кнопка с иконкой. Позиция иконки настраивается.

```vue
<BcIconBtn icon-position="left" :icon-size="20" :gap="8">
  <template #icon><PlusIcon /></template>
  Добавить
</BcIconBtn>
```

#### `BcDotsBtn`
Кнопка с тремя точками (меню действий). Стилизуется через CSS-переменные `--dot-*`.

---

### Ввод данных

#### `BcInput`
Инпут с плавающим лейблом, валидацией и масками.

```vue
<BcInput
  v-model="phone"
  placeholder="Телефон"
  required
  :mask="phoneKzMask"
  :min-len="11"
/>
```

| Проп | Тип | Описание |
|------|-----|----------|
| `modelValue` | `string \| number \| null` | Значение |
| `type` | `string` | HTML-тип инпута |
| `required` | `boolean` | Обязательное поле |
| `minLen`, `maxLen` | `number` | Ограничение длины |
| `equalLength` | `number` | Точная длина |
| `email` | `boolean` | Валидация email |
| `mask` | `BcInputMask` | Маска ввода (format, parse, prefix) |
| `floatingLabel` | `boolean` | Плавающий лейбл (по умолчанию `true`) |
| `readonly` | `boolean` | Только чтение |

**Expose:** `isValid()`, `validate(force?)`

**Готовые маски:** `phoneKzMask`, `anyDeskMask`, `createMask()`

#### `BcDropdown`
Выпадающий список с анимацией и валидацией.

```vue
<BcDropdown
  v-model="selectedId"
  :options="departments"
  placeholder="Отдел"
  key-attr="id"
  placeholder-attr="name"
  required
  reset-el
/>
```

| Проп | Тип | Описание |
|------|-----|----------|
| `options` | `Record<string, any>[]` | Список опций |
| `modelValue` | `OptionKey \| null` | Выбранное значение |
| `keyAttr` | `string` | Ключ для значения опции |
| `placeholderAttr` | `string` | Ключ для отображаемого текста |
| `resetEl` | `boolean` | Показать "Не выбрано" |
| `required`, `readonly` | `boolean` | Валидация / только чтение |

**Expose:** `reset()`, `open()`, `close()`, `isValid()`, `validate(force?)`
**Слоты:** `head`, `reset`, `option`

#### `BcMultiSelect`
Мульти-выбор с поиском, чипами, "выбрать всё".

```vue
<BcMultiSelect
  v-model="selectedIds"
  :options="users"
  :option-key="u => u.id"
  :option-label="u => u.name"
  placeholder="Пользователи"
  searchable
  :max="5"
/>
```

| Проп | Тип | Описание |
|------|-----|----------|
| `options` | `T[]` | Список опций |
| `modelValue` | `OptionKey[]` | Выбранные значения |
| `optionKey` | `(item: T) => OptionKey` | Функция ключа |
| `optionLabel` | `(item: T) => string` | Функция лейбла |
| `searchable` | `boolean` | Поиск по опциям |
| `max`, `min` | `number` | Мин/макс количество выбранных |

**Слоты:** `chip`, `option`, `footer`

#### `BcCheckbox`
Чекбокс. Работает как boolean и как массив значений.

```vue
<!-- Boolean -->
<BcCheckbox v-model="agreed" label="Согласен" />

<!-- Массив -->
<BcCheckbox v-model="selected" :value="item.id" :label="item.name" />
```

---

### Модальные окна

#### `Modal` (BcModal)
Модальное окно с 4 вариантами анимации.

```vue
<Modal v-model="isOpen" :variant="EModalVariant.CENTER_POPUP">
  <template #head>Заголовок</template>
  Контент модалки
  <template #footer>
    <BcBtn @click="isOpen = false">Закрыть</BcBtn>
  </template>
</Modal>
```

| Вариант | Описание |
|---------|----------|
| `EModalVariant.CENTER_POPUP` | По центру экрана |
| `EModalVariant.BOTTOM_SLIDE` | Выезжает снизу |
| `EModalVariant.LEFT_SLIDE` | Выезжает слева |
| `EModalVariant.RIGHT_SLIDE` | Выезжает справа |

**Expose:** `switchModal(state: boolean | null)`
**События:** `close:icon`, `close:overlay`, `close:esc`, `close:trigger`

---

### Уведомления

#### `BcAlertContainer` + `useBcAlert`
Система всплывающих уведомлений.

```vue
<!-- App.vue (один раз) -->
<BcAlertContainer position="TOP_RIGHT" :max-alerts="5" />
```

```ts
import { useBcAlert } from '@bibizyanki/bc-vue-ui'

const alert = useBcAlert()
alert.success('Сохранено')
alert.error('Ошибка при загрузке')
alert.warning('Проверьте данные')
alert.info('Новая версия доступна')
```

Типы: `SUCCESS`, `ERROR`, `WARNING`, `INFO`. Автоскрытие по таймеру, пауза при наведении.

---

### Загрузка файлов

#### `BcFileUpload`
Drag & drop загрузка файлов с превью.

```vue
<BcFileUpload
  ref="uploader"
  :accept="[FileAccept.IMAGE, FileAccept.PDF]"
  multiple
  :max-size="10"
/>
```

**Expose:** `files`, `reset()`, `open()`
**Слоты:** `trigger`, `file-item`

#### `BcFileList`
Список файлов с превью изображений и действиями (просмотр, открыть, удалить).

---

### Всплывающие подсказки и копирование

#### `BcTooltip`
Tooltip, появляющийся при наведении. Позиция задаётся углом `deg` (0 = сверху, 90 = справа, 180 = снизу, 270 = слева). Рендерится через `<Teleport to="body">` — не обрезается overflow.

```vue
<BcTooltip text="Подробнее об этом поле" :deg="90" :gap="12">
  <InformationCircleIcon class="icon size-20" />
</BcTooltip>
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|------|----------|
| `text` | `string` | — | Текст подсказки |
| `deg` | `number` | `0` | Угол позиции в градусах (0 = сверху, 90 = справа, 180 = снизу, 270 = слева) |
| `gap` | `number` | `8` | Отступ от триггера в пикселях |
| `delay` | `number` | `0` | Задержка появления (мс) |
| `hideDelay` | `number` | `0` | Задержка скрытия (мс) |
| `disabled` | `boolean` | `false` | Отключить tooltip |

**CSS-переменные для стилизации:**

```css
.my-wrapper {
  --tooltip-bg: #1f2937;
  --tooltip-color: #fff;
  --tooltip-font-size: 0.75rem;
  --tooltip-padding: 6px 10px;
  --tooltip-radius: 6px;
  --tooltip-max-width: 240px;
  --tooltip-border: none;
  --tooltip-shadow: 0 4px 12px rgba(0,0,0,.15);
  --tooltip-width: max-content;
}
```

---

#### `BcCopyWrapper`
Обёртка, добавляющая кнопку копирования в буфер обмена. Кнопка появляется при наведении (или всегда при `always-visible`). После копирования показывает галочку на 2 секунды.

```vue
<BcCopyWrapper :content="user.email" :always-visible="false">
  {{ user.email }}
</BcCopyWrapper>

<!-- Копирует innerText слота, если content не передан -->
<BcCopyWrapper>
  {{ someText }}
</BcCopyWrapper>
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|------|----------|
| `content` | `string \| number` | — | Текст для копирования. Если не передан — берёт `innerText` слота |
| `tag` | `string` | `'div'` | HTML-тег корневого элемента |
| `position` | `BcCopyWrapperPosition` | `CenterRight` | Позиция кнопки (`CenterRight`, `CenterLeft`) |
| `alwaysVisible` | `boolean` | `false` | Показывать кнопку без наведения |
| `gap` | `number` | `8` | Отступ между контентом и кнопкой |

---

### Отображение данных

#### `BcText`
Текст с обрезкой по символам или строкам.

```vue
<BcText :text="longText" :limit="200" />
<BcText :text="longText" :lines="3" />
```

#### `BcBooleanIndicator`
Цветной индикатор true/false (зелёная галочка / красный крестик).

```vue
<BcBooleanIndicator :value="user.isActive" />
```

#### `BcEmptyPlaceholder`
Заглушка пустого состояния.

```vue
<BcEmptyPlaceholder
  title="Нет данных"
  subtitle="Попробуйте изменить фильтры"
  :illustration="emptyImg"
/>
```

#### `Skeleton`
Скелетон-загрузка с shimmer-анимацией.

```vue
<Skeleton :is-loading="loading" width="200px" height="20px" radius="8px" />
```

---

### Навигация

#### `BcTabs`
Табы с анимированным индикатором.

```vue
<BcTabs v-model="activeTab" :items="[
  { key: 'all', placeholder: 'Все' },
  { key: 'active', placeholder: 'Активные' },
  { key: 'archive', placeholder: 'Архив' },
]" />
```

#### `BcPagination`
Пагинация с умным отображением номеров страниц.

```vue
<BcPagination v-model="page" :total-pages="20" :sibling-count="1" />
```

---

### Формы (контейнеры)

#### Вариант A: `BcFormContainer` + `BcFormRow`
Двухколоночная форма (лейбл слева, поле справа).

```vue
<BcFormContainer @submit="save">
  <BcFormRow label="Имя">
    <BcInput v-model="name" required />
  </BcFormRow>
  <BcFormRow label="Email">
    <BcInput v-model="email" email />
  </BcFormRow>
</BcFormContainer>
```

#### Вариант B: `BcFormB` + `BcFormBGroup`
Форма с нумерованными секциями и сайдбаром.

```vue
<BcFormB>
  <BcFormBGroup label="Основное" hint="Базовая информация">
    <BcInput v-model="name" />
  </BcFormBGroup>
  <BcFormBGroup label="Контакты">
    <BcInput v-model="phone" :mask="phoneKzMask" />
  </BcFormBGroup>
  <template #sidebar>Подсказки</template>
</BcFormB>
```

---

## Виджеты (составные компоненты)

### `BcTable`
Таблица данных с сортировкой, пагинацией, выделением строк и кастомными ячейками.

```vue
<BcTable
  :schema="columns"
  :rows="data"
  :actions="[{ key: 'edit', label: 'Ред.' }, { key: 'delete', label: 'Удалить' }]"
  selectable
  show-per-page
  @row-click="onRowClick"
  @action="onAction"
/>
```

**Слоты:** `cell-{key}` (кастомная ячейка), `action-{key}` (кастомное действие)

### `BcConfirmModal`
Модалка подтверждения с вариантами danger/warning/default.

```vue
<BcConfirmModal
  ref="confirmRef"
  title="Удалить запись?"
  message="Это действие нельзя отменить"
  variant="danger"
  @confirm="(done, fail) => deleteItem().then(done).catch(fail)"
/>

<BcBtn @click="confirmRef.open()">Удалить</BcBtn>
```

### `BcDetailList`
Детальный просмотр записи с инлайн-редактированием полей.

```vue
<BcDetailList
  :fields="[
    { key: 'name', label: 'Имя', editable: true },
    { key: 'email', label: 'Email', editable: true, inputProps: { email: true } },
    { key: 'role', label: 'Роль' },
  ]"
  :data="user"
  title="Профиль"
  @save="(changes, done, fail) => updateUser(changes).then(done).catch(fail)"
/>
```

### `BcEditableField`
Одно поле: значение в `<p>` + кнопка-карандаш, по клику превращается в `BcInput` с кнопкой-галочкой для сохранения. В отличие от `BcDetailList` — не привязан к сущности с несколькими полями, просто «показать + быстро поправить одно значение».

```vue
<BcEditableField
  :model-value="contract.name"
  placeholder="Название"
  required
  @save="(value, done, fail) => updateContract({ name: value }).then(done).catch(() => fail('Не удалось сохранить'))"
/>
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|------|----------|
| `modelValue` | `string \| number \| null` | — | Текущее значение |
| `default` | `string \| number \| null` | — | Дефолт, пробрасывается в `BcInput` |
| `type`, `required`, `minLen`, `maxLen`, `equalLength`, `email` | — | — | Правила валидации `BcInput` |
| `mask` | `BcInputMask` | — | Маска ввода `BcInput` |
| `placeholder` | `string` | — | Плейсхолдер поля при редактировании |
| `readonly` | `boolean` | `false` | Скрыть кнопку-карандаш, поле не редактируется |
| `emptyText` | `string` | `'—'` | Текст вместо значения, если оно пустое |

**События:** `save(value, done, fail)` — родитель делает запрос и вызывает `done()` (успех → возврат к просмотру) или `fail(message?)` (ошибка → остаёмся в редактировании, `message` показывается как ошибка валидации). Кнопка-галочка показывает спиннер, пока не вызван `done`/`fail`.

### `BcLabelList`
Список «лейбл — значение» с поддержкой вложенности (со сворачиванием), копирования, ссылок, tooltip-подсказок и boolean-индикаторов. Подходит для страниц детального просмотра. Чистое отображение, без режима редактирования (для этого — `BcDetailList`).

```vue
<BcLabelList
  :fields="[
    { label: 'ИИН', value: org.iin, copy: true },
    { label: 'Активен', value: org.isActive },                                         <!-- boolean → кружок ✓/✕, не текст -->
    { label: 'Email', value: org.email, info: 'Используется для уведомлений' },         <!-- tooltip-иконка у значения -->
    { label: 'Сайт', value: 'example.com', link: 'https://example.com', blank: true },  <!-- значение как ссылка «в кавычках» -->
    { label: 'Токен', value: org.token, copy: true, hideValue: true },                  <!-- копируется, но не отображается («Скопировать») -->
    { label: 'Адрес', value: null },   <!-- покажет «Не указано» -->
    {
      label: 'Контакты',
      children: [
        { label: 'Телефон', value: org.phone, copy: true },
        { label: 'Факс',    value: org.fax },
      ],
    },
  ]"
  :val-pending="loading"
  storage-key="org-detail"
/>
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|------|----------|
| `fields` | `LabelListField[]` | — | Список полей |
| `valPending` | `boolean` | `false` | Скелетон на значения |
| `labelPending` | `boolean` | `false` | Скелетон на лейблы |
| `storageKey` | `string` | `'default'` | Неймспейс localStorage-ключа состояния свёрнутости групп (`bc-ll:<storageKey>:<label>`) — задавать, если на странице несколько независимых `BcLabelList` |

**Тип `LabelListField`:**

```ts
interface LabelListField {
  label: string;
  value?: unknown;               // string, number, boolean, null/undefined → «Не указано»
  copy?: boolean;                // кнопка копирования (BcCopyWrapper)
  info?: string;                 // tooltip-подсказка рядом со значением (BcTooltip)
  children?: LabelListField[];   // вложенная группа — рекурсивный BcLabelList со сворачиванием
  key?: string;                  // включает кастомные слоты #label-<key> / #value-<key> для этого поля
  link?: string;                 // значение рендерится как ссылка на этот URL
  blank?: boolean;               // ссылка открывается в новой вкладке (target="_blank")
  hideValue?: boolean;           // значение не отображается текстом (для секретов/токенов вместе с copy — копируется, но не светится на экране)
}
```

**Вложенность и сворачивание.** `children` рендерит рекурсивный `BcLabelList` внутри группы, с отступом и левой границей, шеврон-тоглом и анимацией высоты. По умолчанию группы свёрнуты; состояние **персистится в localStorage** (переживает перезагрузку страницы) под ключом `bc-ll:<storageKey>:<label>` — отсюда важность `storageKey`, если на странице несколько списков.

**Кастомный рендер конкретного поля.** Если у поля задан `key`, его можно переопределить слотами `#label-<key>` и `#value-<key>` (оба получают `{ field }`), не трогая остальные поля. Слоты автоматически прокидываются во все вложенные `children` — переопределить можно поле на любом уровне вложенности из корневого `BcLabelList`:

```vue
<BcLabelList :fields="fields" storage-key="org-detail">
  <template #value-status="{ field }">
    <Sticker :theme="statusTheme(field.value)">{{ field.value }}</Sticker>
  </template>
</BcLabelList>
```

**CSS-переменные:**

```css
.my-section {
  --bc-ll-gap: 16px;           /* расстояние между строками */
  --bc-ll-font-size: 1.125rem;
  --bc-ll-label-width: 30%;    /* ширина колонки лейблов */
  --bc-ll-label-color: #4B5563;
  --bc-ll-val-color: #4c4d4f;
  --bc-ll-val-align: flex-end; /* выравнивание значения */
  --bc-ll-empty-color: #9CA3AF;
  --bc-ll-children-ml: 15%;    /* отступ вложенной группы слева */
}
```

---

### `BcRecordList`
Виджет для управления списком записей внутри формы — карточки с редактированием через боковую модалку. Полностью реактивный через `v-model`.

```vue
<BcRecordList
  v-model="bankAccounts"
  :columns="[
    { key: 'bank_name', label: 'Банк' },
    { key: 'account',   label: 'Счёт' },
    { key: 'bik',       label: 'БИК' },
  ]"
  title="Банковские счета"
  add-label="Добавить счёт"
  :before-save="validateAccount"
  @saved="onSaved"
/>

<!-- Слот form — поля внутри боковой модалки -->
<template #form="{ model }">
  <BcInput v-model="model.bank_name" placeholder="Название банка" required />
  <BcInput v-model="model.account"   placeholder="Номер счёта" required />
  <BcInput v-model="model.bik"       placeholder="БИК" />
</template>
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|------|----------|
| `modelValue` | `T[]` | — | Массив записей |
| `columns` | `ColumnDef<T>[]` | — | Колонки: `key` (ключ поля) и `label`. Первая колонка — заголовок карточки, остальные — чипы |
| `title` | `string` | — | Заголовок над списком |
| `addLabel` | `string` | `'Добавить'` | Текст кнопки добавления |
| `addTitle` | `string` | `'Новая запись'` | Заголовок модалки при добавлении |
| `editTitle` | `string` | `'Редактировать запись'` | Заголовок модалки при редактировании |
| `disabled` | `boolean` | `false` | Заблокировать добавление |
| `beforeSave` | `(data, isEdit) => boolean \| Promise<boolean>` | — | Хук перед сохранением. `false` — отменить сохранение |

**События:** `update:modelValue`, `saved(data, isEdit)`, `cancel`
**Expose:** `openAdd()`, `openEdit(index)`
**Слоты:** `trigger` (кастомная кнопка добавления), `form` (поля формы, получает `{ model, isEdit }`)

---

### `BcFormCreate`
Генерация формы из схемы. Поддерживает input, select, multiselect, checkbox, file.

```vue
<BcFormCreate
  v-model="formData"
  :schema="[
    { key: 'name', type: 'input', label: 'Имя', required: true },
    { key: 'department', type: 'select', label: 'Отдел', options: departments },
    { key: 'avatar', type: 'file', label: 'Фото', accept: [FileAccept.IMAGE] },
  ]"
  @submit="onSubmit"
/>
```

**Expose:** `validate()`, `reset()`

**Кастомное поле через слот `field-<key>`** — когда встроенных типов (input/select/multiselect/checkbox/file) не хватает (маска, кастомная разметка и т.п.):

```vue
<BcFormCreate v-model="formData" :schema="schema">
  <template #field-phone="{ value, update, error, field, setRef }">
    <BcInput
      :ref="setRef"
      :model-value="value"
      :mask="phoneKzMask"
      :placeholder="field.placeholder ?? field.label"
      :external-error-message="error"
      @update:model-value="update"
    />
  </template>
</BcFormCreate>
```

Слот отдаёт `{ field, value, update, error, setRef }` — все четыре нужно прокинуть, иначе поле выпадает из формы:
- `:ref="setRef"` — регистрирует инстанс в `fieldRefs`; без этого `validate()` формы поле просто не найдёт и пропустит (сработает только базовая проверка на `required`-пустоту, любая своя валидация компонента — маска, `email` и т.п. — учитываться не будет, даже если сам инпут визуально красный).
- `:model-value="value"` / `@update:model-value="update"` — двусторонняя связь с `modelValue` схемы.
- `:external-error-message="error"` — подхватывает ошибку `requiredOr`-группы, если поле в такой участвует.

Компонент внутри слота обязан сам уметь валидироваться — иметь `validate()` или `isValid()` в `defineExpose` (как `BcInput`/`BcDropdown`/`BcMultiSelect`). Самописный `<input>` без этого зарегистрируется как `ref`, но его состояние `validate()` формы игнорирует.

Слот же `field-<key>` в `BcFormModal` — проброшен насквозь 1-в-1, работает точно так же.

### `BcFormModal`
`BcFormCreate` внутри модального окна. По умолчанию выезжает справа.

```vue
<BcFormModal
  ref="formModalRef"
  :schema="schema"
  v-model="formData"
  title="Новый пользователь"
  @submit="onCreate"
/>

<BcBtn @click="formModalRef.open()">Создать</BcBtn>
```

---

## CSS-утилиты (bibizyanki_utils.css)

Набор утилитарных CSS-классов, не зависящих от фреймворка. Аналог Tailwind, но легковесный и кастомный.

### Flex-раскладка

```html
<div class="flex gap-16 align-center">...</div>
<div class="flex-col gap-8">...</div>
<div class="flex-between-y-center">...</div>
<div class="flex-center">...</div> <!-- justify + align center -->
```

Комбинации: `flex-center`, `flex-x-center`, `flex-y-center`, `flex-column-center`, `flex-between`, `flex-between-y-center`, `flex-between-y-end`, `flex-around`, `flex-evenly`

### Отступы

```html
<div class="p-4 mt-2 mb-4">...</div>  <!-- padding: 16px, margin-top: 8px, margin-bottom: 16px -->
<div class="px-3 py-2">...</div>       <!-- padding: 12px 8px -->
<div class="gap-12">...</div>          <!-- gap: 12px -->
```

Шкала: 1 = 4px, 2 = 8px, 3 = 12px, 4 = 16px ...

### Типографика

```html
<span class="font-600 font-0d875">Жирный текст 14px</span>
<p class="text-center line-h-p140">Центр, line-height 140%</p>
<span class="text-up">UPPERCASE</span>
```

### Цвета (через CSS-переменные)

```html
<div class="bg-primary color-white br-12 p-4">Карточка</div>
<span class="color-error font-600">Ошибка</span>
<div class="bg-background brc-silver">Блок с рамкой</div>
```

Группы: `brand`, `primary`, `primary-accent`, `primary-muted`, `secondary`, `white`, `background`, `neutral-900`, `light-blue-gray`, `silver`, `error`, `red`, `success`

### Border Radius

```html
<div class="br-8">...</div>   <!-- 8px -->
<div class="br-16">...</div>  <!-- 16px -->
<img class="br-48" />         <!-- круглый -->
```

### Прочее

```html
<div class="c-pointer">Кликабельный</div>
<div class="overflow-hidden hide-scroll">Без скролла</div>
<div class="unselectable">Не выделяется</div>
<div class="w-100 h-100">Полная ширина и высота</div>
<div class="p-rel">Relative</div>
<div class="opacity-50">Полупрозрачный</div>
<i class="icon size-20">Иконка 20px</i>
```

---

## Разработка пакета

Пакет является **отдельным git-репозиторием**, который клонируется в `packages/bc-vue-ui/` основного проекта. В `.gitignore` основного проекта он игнорируется.

```bash
# Первичная настройка
cd your-project/packages
git clone <bc-vue-ui-repo-url> bc-vue-ui
cd .. && npm install

# Работа с пакетом
cd packages/bc-vue-ui
git add . && git commit -m "feat: new component"
git push

# Работа с основным проектом
cd ../..
git add . && git commit -m "feat: feature using bc-vue-ui"
git push
```

Два независимых git-репозитория. Изменения в bc-vue-ui коммитятся и пушатся отдельно.

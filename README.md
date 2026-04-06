# @bibizyanki/bc-vue-ui

Библиотека переиспользуемых Vue 3 UI-компонентов. Разработана для быстрой сборки интерфейсов в проектах на Vue 3 + TypeScript.

## Почему стоит использовать

- **Единый UI-кит** — все базовые элементы (кнопки, инпуты, модалки, таблицы, формы) собраны в одном месте и выдержаны в одном стиле
- **Готовая валидация** — инпуты из коробки поддерживают required, minLen, maxLen, email, маски ввода (телефон, anydesk и т.д.)
- **Динамические формы** — генерация форм из схемы (`BcFormCreate`) без ручной вёрстки каждого поля
- **i18n из коробки** — все тексты компонентов переведены на русский и казахский, легко добавить новый язык
- **CSS-утилиты** — набор готовых классов для flex-раскладки, отступов, типографики, цветов — без зависимости от Tailwind
- **TypeScript** — полная типизация пропсов, событий, expose-методов
- **Независимый пакет** — отдельный git-репо, подключается к любому Vue 3 проекту

---

## Установка

### 1. Клонировать пакет в проект

```bash
cd your-project/packages
git clone <bc-vue-ui-repo-url> bc-vue-ui
```

### 2. Добавить зависимость в package.json

```json
{
  "dependencies": {
    "@bibizyanki/bc-vue-ui": "file:./packages/bc-vue-ui"
  }
}
```

### 3. Настроить алиасы

**vite.config.ts:**
```ts
resolve: {
  alias: {
    '@bibizyanki/bc-vue-ui': fileURLToPath(new URL('./packages/bc-vue-ui', import.meta.url)),
  }
}
```

**tsconfig.app.json:**
```json
{
  "include": ["packages/bc-vue-ui/**/*", "packages/bc-vue-ui/**/*.vue"],
  "compilerOptions": {
    "paths": {
      "@bibizyanki/bc-vue-ui": ["./packages/bc-vue-ui/index.ts"],
      "@bibizyanki/bc-vue-ui/*": ["./packages/bc-vue-ui/*"]
    }
  }
}
```

### 4. Подключить CSS

```ts
// main.ts
import '@bibizyanki/bc-vue-ui/src/assets/css/reset.css'
import '@bibizyanki/bc-vue-ui/src/assets/css/bibizyanki_utils.css'
```

### 5. Добавить в .gitignore основного проекта

```gitignore
/packages/bc-vue-ui/
```

### 6. Установить зависимости

```bash
npm install
```

---

## Зависимости (peer dependencies)

| Пакет | Версия | Зачем |
|-------|--------|-------|
| `vue` | ^3.5.0 | Фреймворк — компоненты написаны на Vue 3 Composition API |
| `vue-i18n` | ^11.0.0 | Локализация — все тексты компонентов идут через `$t()` |
| `@heroicons/vue` | ^2.0.0 | Иконки — используются внутри кнопок, алертов, модалок |

Эти пакеты должны быть установлены в основном проекте.

---

## Структура пакета

```
src/
├── utils/          — базовые компоненты
│   ├── button/         Кнопки (Btn, BcIconBtn, BcDotsBtn)
│   ├── input/          Инпут с валидацией и масками
│   ├── dropdown/       Выпадающий список
│   ├── multi_select/   Мульти-выбор с поиском
│   ├── modal/          Модальное окно (4 варианта анимации)
│   ├── tabs/           Табы
│   ├── pagination/     Пагинация
│   ├── skeleton/       Скелетон-загрузка
│   ├── alert/          Алерт-уведомления
│   ├── file_upload/    Загрузка файлов (drag & drop)
│   ├── text/           Текст с обрезкой
│   ├── common/         Чекбокс
│   ├── indicators/     Индикатор boolean
│   ├── empty_placeholder/  Заглушка пустого состояния
│   ├── form_container/     Обёртки для форм (2 варианта)
│   ├── scroll/         Scroll observer
│   └── utils/          Утилитарные функции
├── widgets/        — составные виджеты
│   ├── data_table/     Таблица данных (сортировка, пагинация, выделение)
│   ├── detail_list/    Детальный просмотр с инлайн-редактированием
│   ├── confirm_modal/  Модалка подтверждения (danger/warning/default)
│   └── form_create/    Генератор форм из схемы + форма в модалке
├── i18n/           — локализация (ru, kk)
└── assets/css/     — утилитарные CSS-классы
```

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

```ts
import { phoneKzMask, createMask } from '@bibizyanki/bc-vue-ui/src/utils/input/masks'
```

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

```ts
import { EModalVariant } from '@bibizyanki/bc-vue-ui/src/utils/modal/Modal.type'
```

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
// Из любого компонента
import { useBcAlert } from '@bibizyanki/bc-vue-ui/src/utils/alert'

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

```ts
import { FileAccept } from '@bibizyanki/bc-vue-ui/src/utils/file_upload/types/enums'
```

**Expose:** `files`, `reset()`, `open()`
**Слоты:** `trigger`, `file-item`

#### `BcFileList`
Список файлов с превью изображений и действиями (просмотр, открыть, удалить).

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

<!-- Открыть -->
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

## Локализация (i18n)

Библиотека поставляется с переводами на **русский** и **казахский**.

### Подключение

```ts
// src/i18n/locales/ru.ts
import { bcRu } from '@bibizyanki/bc-vue-ui/src/i18n'

export default {
  // ваши переводы...
  bc: bcRu
}
```

```ts
// src/i18n/locales/kk.ts
import { bcKk } from '@bibizyanki/bc-vue-ui/src/i18n'

export default {
  // ваши переводы...
  bc: bcKk
}
```

### Переключение языка

Язык переключается через стандартный механизм `vue-i18n`:

```ts
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
locale.value = 'kk' // переключить на казахский
locale.value = 'ru' // переключить на русский
```

Все компоненты автоматически обновят свои тексты.

### Добавление нового языка

1. Создать файл перевода в `src/i18n/` пакета (например `en.ts`)
2. Скопировать структуру из `ru.ts` и перевести значения
3. Экспортировать в `src/i18n/index.ts`
4. Подключить в основном проекте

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

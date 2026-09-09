export default {
	validation: {
		required: 'Поле обязательно для заполнения.',
		minLen: 'Минимальная длина — {len} символов.',
		maxLen: 'Максимальная длина — {len} символов.',
		equalLength: 'Длина должна быть ровно {len} символов.',
		email: 'Неверный формат email.',
		requiredSelect: 'Поле обязательно для выбора.',
		unsupportedFormat: 'Формат "{name}" не поддерживается',
		fileTooLarge: 'Файл "{name}" превышает {maxSize} MB',
		duplicateFile: 'Файл "{name}" уже добавлен',
		tooManyFiles: 'Можно приложить не более {maxFiles} файлов',
	},
	dropdown: {
		placeholder: 'Выберите значение',
		notSelected: 'Не выбрано',
		search: 'Поиск...',
		searchHint: 'Введите значение для поиска',
		notFound: 'Ничего не найдено',
	},
	multiSelect: {
		placeholder: 'Выберите...',
		search: 'Поиск...',
		searchHint: 'Введите значение для поиска',
		selectAll: 'Выбрать все',
		deselectAll: 'Снять все',
		notFound: 'Ничего не найдено',
		min: 'Минимум: {min}',
		remove: 'Убрать «{label}»',
	},
	emptyPlaceholder: {
		title: 'Данная страница пока что пуста',
		subtitle: 'Управляйте своими данными, добавив их',
	},
	fileUpload: {
		dragText: 'Перенесите фото сюда либо',
		attach: 'Прикрепите',
		maxFileSize: 'Максимальный вес файла: {maxSize} MB',
		fileCount: '0 файлов | {n} файл | {n} файла | {n} файлов',
	},
	confirmModal: {
		title: 'Подтверждение',
		message: 'Вы уверены?',
		confirm: 'Подтвердить',
		cancel: 'Отмена',
	},
	detailList: {
		edit: 'Редактировать',
		cancel: 'Отмена',
		save: 'Сохранить',
	},
	formCreate: {
		submit: 'Создать',
	},
	formModal: {
		title: 'Создание',
		submit: 'Создать',
	},
	table: {
		rangeOf: '{start}-{end} из {total} записей',
		show: 'Показать',
		records: 'записей',
		emptyTitle: 'Таблица пуста',
		emptySubtitle: 'Здесь появятся данные после их добавления',
	},
	stepperModal: {
		back: 'Назад',
		next: 'Далее',
		submit: 'Отправить',
	},
	alert: {
		close: 'Закрыть уведомление',
	},
}

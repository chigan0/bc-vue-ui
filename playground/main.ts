import { createApp } from "vue";
import { createI18n } from "vue-i18n";
import { initBcUi } from "@bibizyanki/bc-vue-ui";
import App from "./App.vue";
import router from "./core/router.js";

const i18n = createI18n({
    legacy: false,
    locale: "ru",
    fallbackLocale: "ru",
    messages: { ru: {}, kk: {} },
});

// initBcUi теперь async (динамический import CSS) — обязательно await и ДО router/mount,
// иначе первый рендер идёт с _t = null → варнинг "initBcUi() не вызван" + сырые ключи
await initBcUi({ i18n });

const app = createApp(App);
app.use(i18n);
app.use(router);
app.mount("#bc-play");

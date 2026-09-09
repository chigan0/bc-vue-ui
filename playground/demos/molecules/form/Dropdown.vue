<script setup lang="ts">
    import { ref } from "vue";
    import {
        BcDropdown,
        type OptionKey,
        type BcDropdownExpose,
        type Option,
    } from "@bibizyanki/bc-vue-ui";

    // дефолтная форма опции: { key, placeholder }
    const depts = [
        { key: 1, placeholder: "Разработка" },
        { key: 2, placeholder: "Дизайн" },
        { key: 3, placeholder: "Продажи" },
        { key: 4, placeholder: "Поддержка" },
    ];
    const dept = ref<OptionKey | null>(null);
    const lastChange = ref<Option | null>(null);

    // свои атрибуты
    const users = [
        { id: "u1", name: "Алексей" },
        { id: "u2", name: "Мария" },
        { id: "u3", name: "Данияр" },
    ];
    const user = ref<OptionKey | null>(null);

    // required + expose
    const reqRef = ref<BcDropdownExpose>();
    const reqVal = ref<OptionKey | null>(null);
    const validState = ref<string>("");
    function doValidate() {
        validState.value = reqRef.value?.validate() ? "valid" : "invalid";
    }

    // search
    const searchable = ref(true);
    const localSearch = ref(true);
    const searchLog = ref<string[]>([]);
    const sVal = ref<OptionKey | null>(null);

    // readonly / loading / external error
    const readonly = ref(false);
    const loading = ref(false);
    const extError = ref("");
    const eVal = ref<OptionKey | null>(null);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcDropdown <span class="src">form/dropdown</span></h1>
            <p class="muted">селект с валидацией, поиском и полным option в @change</p>
        </header>

        <!-- базовый -->
        <section class="flex-col gap-8">
            <h3>базовый + <code>resetEl</code> + <code>@change</code></h3>
            <BcDropdown
                v-model="dept"
                :options="depts"
                placeholder="Отдел"
                reset-el
                @change="(o) => (lastChange = o)"
            />
            <p class="muted">
                modelValue = <b>{{ dept }}</b> · @change option = <b>{{ JSON.stringify(lastChange) }}</b>
            </p>
        </section>

        <!-- свои атрибуты -->
        <section class="flex-col gap-8">
            <h3>свои <code>key-attr</code> / <code>placeholder-attr</code></h3>
            <BcDropdown
                v-model="user"
                :options="users"
                key-attr="id"
                placeholder-attr="name"
                placeholder="Пользователь"
            />
            <p class="muted">user = <b>{{ user }}</b></p>
        </section>

        <!-- required + expose -->
        <section class="flex-col gap-8">
            <h3><code>required</code> + expose <code>validate()</code> / <code>reset()</code></h3>
            <BcDropdown ref="reqRef" v-model="reqVal" :options="depts" placeholder="Обязательное" required />
            <div class="flex gap-8">
                <button @click="doValidate">validate()</button>
                <button @click="reqRef?.reset()">reset()</button>
                <button @click="reqRef?.open()">open()</button>
            </div>
            <p class="muted">validate() → <b>{{ validState || "—" }}</b></p>
        </section>

        <!-- search -->
        <section class="flex-col gap-8">
            <h3><code>searchable</code></h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="searchable" /> <span>searchable</span>
                </label>
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="localSearch" /> <span>localSearch</span>
                </label>
            </div>
            <BcDropdown
                v-model="sVal"
                :options="depts"
                placeholder="Поиск по отделам"
                :searchable="searchable"
                :local-search="localSearch"
                @search="(q: string) => searchLog.unshift(q)"
            />
            <p class="muted">@search: {{ searchLog.slice(0, 5).join(" · ") || "—" }}</p>
        </section>

        <!-- readonly / loading / external error -->
        <section class="flex-col gap-8">
            <h3><code>readonly</code> · <code>loading</code> · <code>externalErrorMessage</code></h3>
            <div class="flex gap-16 align-center">
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="readonly" /> <span>readonly</span>
                </label>
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="loading" /> <span>loading</span>
                </label>
                <label class="flex gap-8 align-center">
                    <span>externalError</span>
                    <input v-model="extError" placeholder="текст ошибки" />
                </label>
            </div>
            <BcDropdown
                v-model="eVal"
                :options="depts"
                placeholder="Отдел"
                :readonly="readonly"
                :loading="loading"
                :external-error-message="extError || null"
            />
        </section>
    </div>
</template>

<style scoped>
    .src {
        font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace;
        color: #6b7280;
        background: #f7f8fa;
        border: 1px solid #e3e6ea;
        border-radius: 6px;
        padding: 3px 6px;
    }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    section h3 { margin: 0; }
    button {
        padding: 4px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        cursor: pointer;
        font-size: 0.85rem;
    }
</style>

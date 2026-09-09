<script setup lang="ts">
    import { ref } from "vue";
    import { BcMultiSelect, type BcMultiSelectExpose } from "@bibizyanki/bc-vue-ui";

    // OptionKey из barrel неоднозначен (dropdown vs multi-select экспортят одноимённый тип) —
    // берём локально то, что нужно multi-select
    type Key = string | number;

    type User = { id: string; name: string };
    const users: User[] = [
        { id: "u1", name: "Алексей" },
        { id: "u2", name: "Мария" },
        { id: "u3", name: "Данияр" },
        { id: "u4", name: "Ольга" },
        { id: "u5", name: "Тимур" },
        { id: "u6", name: "Сауле" },
    ];
    const key = (u: User) => u.id;
    const label = (u: User) => u.name;

    // базовый
    const picked = ref<Key[]>(["u1"]);

    // search
    const searchable = ref(true);
    const localSearch = ref(true);

    // constraints + expose
    const cRef = ref<BcMultiSelectExpose>();
    const cVal = ref<Key[]>([]);
    const min = ref(2);
    const max = ref(3);
    const validState = ref("");

    // states
    const disabled = ref(false);
    const readonly = ref(false);
    const loading = ref(false);
    const extErr = ref("");
    const sVal = ref<Key[]>([]);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 720px">
        <header>
            <h1>BcMultiSelect <span class="src">form/multi-select</span></h1>
            <p class="muted">мульти-выбор с поиском, чипами, min/max, dirty-gated валидацией</p>
        </header>

        <section class="flex-col gap-8">
            <h3>базовый + <code>optionKey</code> / <code>optionLabel</code></h3>
            <BcMultiSelect
                v-model="picked"
                :options="users"
                :option-key="key"
                :option-label="label"
                placeholder="Пользователи"
            />
            <p class="muted">modelValue = <b>{{ JSON.stringify(picked) }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3><code>searchable</code></h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="searchable" /> searchable</label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="localSearch" /> localSearch</label>
            </div>
            <BcMultiSelect
                v-model="sVal"
                :options="users"
                :option-key="key"
                :option-label="label"
                placeholder="Поиск"
                :searchable="searchable"
                :local-search="localSearch"
            />
        </section>

        <section class="flex-col gap-8">
            <h3><code>min</code> / <code>max</code> / <code>required</code> + expose</h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center">min <input type="number" min="0" max="6" v-model.number="min" style="width:56px" /></label>
                <label class="flex gap-8 align-center">max <input type="number" min="1" max="6" v-model.number="max" style="width:56px" /></label>
            </div>
            <BcMultiSelect
                ref="cRef"
                v-model="cVal"
                :options="users"
                :option-key="key"
                :option-label="label"
                placeholder="Выбери 2–3"
                required
                :min="min"
                :max="max"
            />
            <div class="flex gap-8">
                <button @click="validState = cRef?.validate() ? 'valid' : 'invalid'">validate()</button>
                <button @click="cRef?.reset()">reset()</button>
            </div>
            <p class="muted">
                validate() → <b>{{ validState || "—" }}</b> ·
                selectedOptions = <b>{{ (cRef?.selectedOptions ?? []).map((u: any) => u.name).join(", ") || "—" }}</b>
            </p>
        </section>

        <section class="flex-col gap-8">
            <h3><code>disabled</code> · <code>readonly</code> · <code>loading</code> · <code>externalErrorMessage</code></h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="disabled" /> disabled</label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="readonly" /> readonly</label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="loading" /> loading</label>
                <label class="flex gap-8 align-center">extErr <input v-model="extErr" placeholder="текст" /></label>
            </div>
            <BcMultiSelect
                v-model="sVal"
                :options="users"
                :option-key="key"
                :option-label="label"
                placeholder="Пользователи"
                :disabled="disabled"
                :readonly="readonly"
                :loading="loading"
                :external-error-message="extErr || null"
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

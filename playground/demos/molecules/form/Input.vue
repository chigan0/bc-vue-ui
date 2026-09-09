<script setup lang="ts">
    import { ref } from "vue";
    import {
        BcInput,
        phoneKzMask,
        anyDeskMask,
        createMask,
        type BcInputExpose,
    } from "@bibizyanki/bc-vue-ui";

    // базовый
    const name = ref("");

    // валидация
    const emailRef = ref<BcInputExpose>();
    const email = ref("");
    const validState = ref("");

    // маски
    const phone = ref("");
    const anydesk = ref("");
    const iban = ref("");
    // createMask(template, inputProps?, emitFormatted?) — '#' = цифра, prefix = всё до первого '#'
    const ibanMask = createMask("KZ## #### #### #### ####", undefined, true);

    // поведение
    const clearableVal = ref("очисти меня");
    const capsVal = ref("");
    const readonlyVal = ref("только чтение");
    const debouncedVal = ref("");
    const debouncedEcho = ref("");
    const extErr = ref("");
    const extErrVal = ref("");
    const lastValid = ref<boolean | null>(null);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 720px">
        <header>
            <h1>BcInput <span class="src">form/input</span></h1>
            <p class="muted">floating label, валидация (dirty-gated), маски, clearable/capitalize/debounce</p>
        </header>

        <section class="flex-col gap-8">
            <h3>базовый + <code>floatingLabel</code></h3>
            <BcInput v-model="name" placeholder="Имя" />
            <p class="muted">value = <b>{{ name }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>валидация: <code>required</code> + <code>email</code> + expose</h3>
            <BcInput
                ref="emailRef"
                v-model="email"
                placeholder="Email"
                required
                email
                @valid-change="(v: boolean) => (lastValid = v)"
            />
            <div class="flex gap-8">
                <button @click="validState = emailRef?.validate() ? 'valid' : 'invalid'">validate()</button>
                <button @click="emailRef?.reset()">reset()</button>
            </div>
            <p class="muted">validate() → <b>{{ validState || "—" }}</b> · @valid-change → <b>{{ lastValid }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>маски</h3>
            <BcInput v-model="phone" placeholder="Телефон" :mask="phoneKzMask" />
            <BcInput v-model="anydesk" placeholder="AnyDesk" :mask="anyDeskMask" />
            <BcInput v-model="iban" placeholder="IBAN" :mask="ibanMask" />
            <p class="muted">phone=<b>{{ phone }}</b> · anydesk=<b>{{ anydesk }}</b> · iban=<b>{{ iban }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>поведение</h3>
            <BcInput v-model="clearableVal" placeholder="clearable" clearable />
            <BcInput v-model="capsVal" placeholder="capitalize" capitalize />
            <BcInput v-model="readonlyVal" placeholder="readonly" readonly />
            <BcInput
                v-model="debouncedVal"
                placeholder="debounce 500"
                :debounce="500"
                @update:model-value="(v: any) => (debouncedEcho = v)"
            />
            <p class="muted">debounced echo = <b>{{ debouncedEcho }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3><code>externalErrorMessage</code></h3>
            <label class="flex gap-8 align-center">
                <span>текст ошибки</span>
                <input v-model="extErr" placeholder="напр. «уже занят»" />
            </label>
            <BcInput v-model="extErrVal" placeholder="Логин" :external-error-message="extErr || null" />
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

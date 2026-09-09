<script setup lang="ts">
    import { ref } from "vue";
    import { BcTextarea, type BcTextareaExpose } from "@bibizyanki/bc-vue-ui";

    const basic = ref("");

    const vRef = ref<BcTextareaExpose>();
    const vVal = ref("");
    const validState = ref("");

    const rows = ref(4);
    const readonly = ref(false);
    const isNotAllowed = ref(false);
    const extErr = ref("");
    const sVal = ref("");
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 720px">
        <header>
            <h1>BcTextarea <span class="src">form/textarea</span></h1>
            <p class="muted">floating label, валидация (dirty-gated), <code>rows</code>, external error</p>
        </header>

        <section class="flex-col gap-8">
            <h3>базовый</h3>
            <BcTextarea v-model="basic" placeholder="Комментарий" :rows="3" />
            <p class="muted">value = <b>{{ basic || "—" }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>валидация: <code>required</code> + <code>minLen</code> / <code>maxLen</code> + expose</h3>
            <BcTextarea
                ref="vRef"
                v-model="vVal"
                placeholder="Мин. 10, макс. 100"
                required
                :min-len="10"
                :max-len="100"
            />
            <div class="flex gap-8">
                <button @click="validState = vRef?.validate() ? 'valid' : 'invalid'">validate()</button>
                <button @click="vRef?.reset()">reset()</button>
            </div>
            <p class="muted">validate() → <b>{{ validState || "—" }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3><code>rows</code> · <code>readonly</code> · <code>isNotAllowed</code> · <code>externalErrorMessage</code></h3>
            <div class="flex gap-16 align-center">
                <label class="flex gap-8 align-center">
                    rows <input type="range" min="2" max="10" v-model.number="rows" /> <b>{{ rows }}</b>
                </label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="readonly" /> readonly</label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="isNotAllowed" /> isNotAllowed</label>
                <label class="flex gap-8 align-center">extErr <input v-model="extErr" placeholder="текст" /></label>
            </div>
            <BcTextarea
                v-model="sVal"
                placeholder="Настраиваемый"
                :rows="rows"
                :readonly="readonly"
                :is-not-allowed="isNotAllowed"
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

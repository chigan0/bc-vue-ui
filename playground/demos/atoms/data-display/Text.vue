<script setup lang="ts">
    import { ref } from "vue";
    import { BcText } from "@bibizyanki/bc-vue-ui";

    const sample =
        "Первое предложение. Второе, чуть длиннее предложение! Третье предложение с вопросом? " +
        "Четвёртое предложение здесь. Пятое и последнее предложение в примере.";

    const limit = ref(0);
    const lines = ref(0);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcText <span class="src">data-display/text</span></h1>
            <p class="muted">обрезка по символам (<code>limit</code>) или по предложениям (<code>lines</code>) + «показать ещё»</p>
        </header>

        <section class="flex-col gap-8">
            <h3>настройки</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">limit (симв.)</span>
                <input type="range" min="0" max="120" step="5" v-model.number="limit" /> <b>{{ limit || "off" }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">lines (предл.)</span>
                <input type="range" min="0" max="5" v-model.number="lines" /> <b>{{ lines || "off" }}</b>
            </label>
        </section>

        <section class="flex-col gap-8">
            <h3>результат</h3>
            <div class="box">
                <BcText :text="sample" :limit="limit" :lines="lines" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3><code>tag</code></h3>
            <div class="box">
                <BcText text="Это заголовок через tag=h3" tag="h3" />
                <BcText text="Это span через tag=span" tag="span" />
            </div>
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
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 16px; }
</style>

<script setup lang="ts">
    import { ref } from "vue";
    import { BcTooltip } from "@bibizyanki/bc-vue-ui";

    const deg = ref(0);
    const gap = ref(8);
    const delay = ref(0);
    const hideDelay = ref(0);
    const disabled = ref(false);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcTooltip <span class="src">feedback/tooltip</span></h1>
            <p class="muted">
                тултип по hover через <code>&lt;Teleport to="body"&gt;</code>, позиция углом <code>deg</code>
                (0 сверху, 90 справа, 180 снизу, 270 слева)
            </p>
        </header>

        <section class="flex-col gap-8">
            <h3>настройки</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">deg</span>
                <select v-model.number="deg">
                    <option :value="0">0 — сверху</option>
                    <option :value="90">90 — справа</option>
                    <option :value="180">180 — снизу</option>
                    <option :value="270">270 — слева</option>
                </select>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">gap</span>
                <input type="range" min="0" max="24" v-model.number="gap" /> <b>{{ gap }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">delay</span>
                <input type="range" min="0" max="800" step="50" v-model.number="delay" /> <b>{{ delay }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">hideDelay</span>
                <input type="range" min="0" max="800" step="50" v-model.number="hideDelay" /> <b>{{ hideDelay }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="disabled" /> <span>disabled</span>
            </label>
        </section>

        <section class="flex-col gap-8">
            <h3>наведи на элемент</h3>
            <div class="box">
                <BcTooltip
                    text="Подсказка к этому элементу"
                    :deg="deg"
                    :gap="gap"
                    :delay="delay"
                    :hide-delay="hideDelay"
                    :disabled="disabled"
                >
                    <button class="trigger">навести сюда</button>
                </BcTooltip>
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
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 48px; display: flex; justify-content: center; }
    .trigger {
        padding: 8px 18px;
        border: 1px solid #2563eb;
        border-radius: 8px;
        background: #2563eb;
        color: #fff;
        cursor: pointer;
    }
</style>

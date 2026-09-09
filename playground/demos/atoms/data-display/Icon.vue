<script setup lang="ts">
    import { ref } from "vue";
    import { BcIcon } from "@bibizyanki/bc-vue-ui";

    const position = ref<"left" | "right" | "top" | "bottom">("left");
    const size = ref(20);
    const gap = ref(8);
    const withText = ref(true);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcIcon <span class="src">data-display/icon</span></h1>
            <p class="muted">слот <code>#icon</code> + опциональный текст, позиция и размер через пропсы</p>
        </header>

        <section class="flex-col gap-8">
            <h3>настройки</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">position</span>
                <select v-model="position">
                    <option>left</option><option>right</option><option>top</option><option>bottom</option>
                </select>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">size</span>
                <input type="range" min="12" max="48" v-model.number="size" /> <b>{{ size }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 90px">gap</span>
                <input type="range" min="0" max="24" v-model.number="gap" /> <b>{{ gap }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="withText" /> <span>с текстом (выкл — icon-only)</span>
            </label>
        </section>

        <section class="flex-col gap-8">
            <h3>результат</h3>
            <div class="box">
                <BcIcon :size="size" :gap="gap" :position="position">
                    <template #icon>
                        <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="2">
                            <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                        </svg>
                    </template>
                    <template v-if="withText">Добавить элемент</template>
                </BcIcon>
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
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 20px; display: inline-flex; }
</style>

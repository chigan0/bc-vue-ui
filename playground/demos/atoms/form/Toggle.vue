<script setup lang="ts">
    import { ref } from "vue";
    import { BcToggle } from "@bibizyanki/bc-vue-ui";

    const disabled = ref(false);

    const notifications = ref(true);
    const toggleChanges = ref(0);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcToggle <span class="src">form/toggle</span></h1>
            <p class="muted">v-model · @change · disabled</p>
        </header>

        <label class="flex gap-8 align-center">
            <input type="checkbox" v-model="disabled" />
            <span>disabled</span>
        </label>

        <section class="flex-col gap-8">
            <h3>базовый</h3>
            <BcToggle
                v-model="notifications"
                :disabled="disabled"
                label="Уведомления"
                @change="() => toggleChanges++"
            />
            <p class="muted">
                notifications = <b>{{ notifications }}</b> · @change вызван <b>{{ toggleChanges }}</b> раз
            </p>
        </section>

        <section class="flex-col gap-8">
            <h3>CSS-переменные</h3>
            <div class="tinted flex gap-16 align-center">
                <BcToggle :model-value="true" label="toggle" />
            </div>
            <p class="muted">
                обёртка задаёт <code>--bc-toggle-bg-on</code>, <code>--bc-toggle-width</code>, <code>--bc-toggle-height</code>
            </p>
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

    .tinted {
        --bc-toggle-bg-on: #16a34a;
        --bc-toggle-width: 52px;
        --bc-toggle-height: 28px;
        padding: 12px;
        border: 1px dashed #cbd5e1;
        border-radius: 10px;
    }
</style>

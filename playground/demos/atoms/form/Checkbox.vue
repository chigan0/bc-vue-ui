<script setup lang="ts">
    import { ref } from "vue";
    import { BcCheckbox } from "@bibizyanki/bc-vue-ui";

    const disabled = ref(false);

    // boolean
    const agreed = ref(false);

    // array (группа)
    const picked = ref<string[]>(["ru"]);
    const langs = [
        { id: "ru", name: "Русский" },
        { id: "kk", name: "Қазақша" },
        { id: "en", name: "English" },
    ];

    // uncontrolled (только @change)
    const lastUncontrolled = ref<boolean | null>(null);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcCheckbox <span class="src">form/checkbox</span></h1>
            <p class="muted">boolean · массив · uncontrolled</p>
        </header>

        <label class="flex gap-8 align-center">
            <input type="checkbox" v-model="disabled" />
            <span>disabled (для всех ниже)</span>
        </label>

        <section class="flex-col gap-8">
            <h3>boolean <code>v-model</code></h3>
            <BcCheckbox v-model="agreed" :disabled="disabled" label="Согласен с условиями" />
            <p class="muted">agreed = <b>{{ agreed }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>массив (<code>v-model</code> = array + <code>:value</code>)</h3>
            <div class="flex gap-16">
                <BcCheckbox
                    v-for="l in langs"
                    :key="l.id"
                    v-model="picked"
                    :value="l.id"
                    :disabled="disabled"
                    :label="l.name"
                />
            </div>
            <p class="muted">picked = <b>{{ JSON.stringify(picked) }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>uncontrolled (без <code>v-model</code>, только <code>@change</code>)</h3>
            <BcCheckbox
                :disabled="disabled"
                label="Просто событие"
                @change="(v: boolean) => (lastUncontrolled = v)"
            />
            <p class="muted">последний @change = <b>{{ lastUncontrolled }}</b></p>
        </section>

        <section class="flex-col gap-8">
            <h3>CSS-переменные</h3>
            <div class="tinted flex gap-16 align-center">
                <BcCheckbox :model-value="true" label="checkbox" />
            </div>
            <p class="muted">
                обёртка задаёт <code>--bc-checkbox-bg-checked</code>, <code>--bc-checkbox-size</code>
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
        --bc-checkbox-bg-checked: #16a34a;
        --bc-checkbox-border-checked: #16a34a;
        --bc-checkbox-size: 22px;
        padding: 12px;
        border: 1px dashed #cbd5e1;
        border-radius: 10px;
    }
</style>

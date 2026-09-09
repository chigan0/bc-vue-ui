<script setup lang="ts">
    import { ref } from "vue";
    import { BcVerticalTabs, type VerticalTabItem } from "@bibizyanki/bc-vue-ui";

    const tabs: VerticalTabItem[] = [
        { key: "general", label: "Общее" },
        {
            key: "security",
            label: "Безопасность",
            children: [
                { key: "password", label: "Пароль" },
                { key: "sessions", label: "Сессии" },
            ],
        },
        { key: "billing", label: "Оплата", lazy: true },
    ];

    const active = ref("general");
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcVerticalTabs <span class="src">navigation/vertical-tabs</span></h1>
            <p class="muted">вертикальная навигация с вложенностью, lazy/keepAlive, память в url/localStorage</p>
        </header>

        <section class="flex-col gap-8">
            <div class="box">
                <BcVerticalTabs v-model="active" :tabs="tabs" memory="url" memory-key="vt-demo">
                    <template #general><div class="pane">Раздел «Общее»</div></template>
                    <template #password><div class="pane">Смена пароля</div></template>
                    <template #sessions><div class="pane">Активные сессии</div></template>
                    <template #billing><div class="pane">Оплата (lazy — смонтировано при первом заходе)</div></template>
                </BcVerticalTabs>
            </div>
            <p class="muted">active = <b>{{ active }}</b></p>
        </section>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 16px; }
    .pane { padding: 12px; background: #f8fafc; border-radius: 8px; }
</style>

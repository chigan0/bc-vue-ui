<script setup lang="ts">
    import { ref } from "vue";
    import { BcLabelList, type LabelListField } from "@bibizyanki/bc-vue-ui";

    const pending = ref(false);

    const fields: LabelListField[] = [
        { label: "ИИН", value: "990101300123", copy: true },
        { label: "Активен", value: true },
        { label: "Email", value: "org@example.com", info: "Используется для уведомлений", copy: true },
        { label: "Сайт", value: "example.com", link: "https://example.com", blank: true },
        { label: "Адрес", value: null },
        {
            label: "Контакты",
            children: [
                { label: "Телефон", value: "+7 701 000 00 00", copy: true },
                { label: "Факс", value: "—" },
            ],
        },
    ];
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcLabelList <span class="src">data-display/label-list</span></h1>
            <p class="muted">«лейбл — значение»: вложенность, копирование, ссылки, tooltip, «Не указано»</p>
        </header>

        <section class="flex-col gap-8">
            <label class="flex gap-8 align-center"><input type="checkbox" v-model="pending" /> valPending (скелетоны на значения)</label>
            <div class="box">
                <BcLabelList :fields="fields" :val-pending="pending" />
            </div>
        </section>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 16px; }
</style>

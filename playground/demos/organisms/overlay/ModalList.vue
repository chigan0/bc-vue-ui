<script setup lang="ts">
    import { ref } from "vue";
    import { BcModalList, type BcModalListItem, type BcModalListExpose } from "@bibizyanki/bc-vue-ui";

    const modalRef = ref<BcModalListExpose>();
    const lastAction = ref("");

    const items: BcModalListItem[] = [
        { key: 1, title: "Документ A.pdf", description: "2.1 MB · загружен 12.03", actionLabel: "Открыть", onAction: () => (lastAction.value = "открыл A") },
        { key: 2, title: "Документ B.docx", description: "540 KB", actionLabel: "Открыть", onAction: () => (lastAction.value = "открыл B") },
        { key: 3, title: "Архив.zip", description: "заблокирован", actionLabel: "Открыть", disabled: true, disabledReason: "нет доступа" },
    ];
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcModalList <span class="src">overlay/modal-list</span></h1>
            <p class="muted">список карточек с действиями внутри модалки; expose <code>open()</code> / <code>close()</code></p>
        </header>

        <section class="flex-col gap-8">
            <button @click="modalRef?.open()">открыть список</button>
            <p class="muted">последнее действие: <b>{{ lastAction || "—" }}</b></p>
        </section>

        <BcModalList
            ref="modalRef"
            title="Файлы договора"
            total-label="файлов"
            :total="items.length"
            :items="items"
        />
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
</style>

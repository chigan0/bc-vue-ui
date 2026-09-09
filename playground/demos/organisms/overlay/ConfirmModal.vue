<script setup lang="ts">
    import { ref } from "vue";
    import { BcConfirmModal, type BcConfirmModalExpose } from "@bibizyanki/bc-vue-ui";

    const plainRef = ref<BcConfirmModalExpose>();
    const commentRef = ref<BcConfirmModalExpose>();
    const result = ref("");

    // @confirm(done, fail, comment) — родитель делает действие и подтверждает
    function onConfirm(done: () => void, _fail: () => void, comment: string | null) {
        result.value = `confirm${comment ? ` · комментарий: "${comment}"` : ""} → ждём 700мс`;
        setTimeout(() => {
            done();
            result.value = `done()${comment ? ` · "${comment}"` : ""}`;
        }, 700);
    }
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcConfirmModal <span class="src">overlay/confirm-modal</span></h1>
            <p class="muted">модалка подтверждения; <code>@confirm(done, fail, comment)</code> с async-спиннером на кнопке</p>
        </header>

        <section class="flex-col gap-8">
            <h3>варианты</h3>
            <div class="flex gap-8">
                <button @click="plainRef?.open()">открыть (danger)</button>
                <button @click="commentRef?.open()">открыть с полем комментария</button>
            </div>
            <p class="muted">результат: <b>{{ result || "—" }}</b></p>
        </section>

        <BcConfirmModal
            ref="plainRef"
            title="Удалить запись?"
            message="Это действие нельзя отменить"
            variant="danger"
            confirm-text="Удалить"
            cancel-text="Отмена"
            @confirm="onConfirm"
        />

        <BcConfirmModal
            ref="commentRef"
            title="Отклонить заявку?"
            message="Укажите причину отклонения"
            variant="warning"
            :comment-field="{ placeholder: 'Причина', required: true, rows: 3 }"
            @confirm="onConfirm"
        />
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    section h3 { margin: 0; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
</style>

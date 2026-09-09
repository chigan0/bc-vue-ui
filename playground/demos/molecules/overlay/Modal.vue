<script setup lang="ts">
    import { ref } from "vue";
    import { Modal, EModalVariant, type ModalExpose } from "@bibizyanki/bc-vue-ui";

    const variant = ref<EModalVariant>(EModalVariant.CENTER_POPUP);

    // через v-model
    const open = ref(false);

    // через expose
    const modalRef = ref<ModalExpose>();

    // события закрытия
    const lastClose = ref("");

    // confirmClose
    const confirmOpen = ref(false);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 720px">
        <header>
            <h1>Modal <span class="src">overlay/modal</span></h1>
            <p class="muted">4 варианта анимации, v-model / switchModal(), события close:*</p>
        </header>

        <section class="flex-col gap-8">
            <h3>variant</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 70px">variant</span>
                <select v-model="variant">
                    <option :value="EModalVariant.CENTER_POPUP">CENTER_POPUP</option>
                    <option :value="EModalVariant.BOTTOM_SLIDE">BOTTOM_SLIDE</option>
                    <option :value="EModalVariant.LEFT_SLIDE">LEFT_SLIDE</option>
                    <option :value="EModalVariant.RIGHT_SLIDE">RIGHT_SLIDE</option>
                </select>
            </label>
        </section>

        <section class="flex-col gap-8">
            <h3>открытие</h3>
            <div class="flex gap-8">
                <button @click="open = true">v-model = true</button>
                <button @click="modalRef?.switchModal(true)">switchModal(true)</button>
            </div>
            <p class="muted">последнее событие закрытия: <b>{{ lastClose || "—" }}</b></p>
        </section>

        <Modal
            ref="modalRef"
            v-model="open"
            :variant="variant"
            @close:icon="lastClose = 'icon'"
            @close:overlay="lastClose = 'overlay'"
            @close:esc="lastClose = 'esc'"
            @close:trigger="(r: string) => (lastClose = `trigger(${r})`)"
        >
            <template #head>Заголовок модалки</template>

            <div class="flex-col gap-8">
                <p>Контент. Закрыть можно крестиком, кликом по оверлею, Esc или кнопкой ниже.</p>
                <p class="muted">variant = {{ variant }}</p>
            </div>

            <template #footer>
                <button @click="open = false">Закрыть (footer)</button>
            </template>
        </Modal>

        <section class="flex-col gap-8">
            <h3><code>confirmClose</code> — спросить перед закрытием</h3>
            <button @click="confirmOpen = true">открыть</button>
            <Modal
                v-model="confirmOpen"
                :variant="EModalVariant.CENTER_POPUP"
                confirm-close
                confirm-title="Точно закрыть?"
                confirm-subtitle="Несохранённые данные потеряются"
                confirm-close-text="Закрыть"
                confirm-cancel-text="Остаться"
            >
                <template #head>С подтверждением</template>
                <p>Попробуй закрыть через крестик / оверлей / Esc — спросит подтверждение.</p>
            </Modal>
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
        padding: 6px 14px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        cursor: pointer;
        font-size: 0.85rem;
    }
</style>

<script setup lang="ts">
    import { ref } from "vue";
    import {
        BcFormCreate,
        BcFormModal,
        FileAccept,
        type FormField,
        type BcFormCreateExpose,
    } from "@bibizyanki/bc-vue-ui";

    const schema: FormField[] = [
        { key: "name", type: "input", label: "Имя", required: true, minLen: 2 },
        { key: "email", type: "input", label: "Email", email: true, required: true },
        {
            key: "dept",
            type: "select",
            label: "Отдел",
            options: [
                { key: 1, placeholder: "Разработка" },
                { key: 2, placeholder: "Дизайн" },
            ],
            resetEl: true,
        },
        { key: "agree", type: "checkbox", label: "Согласен с условиями" },
        { key: "avatar", type: "file", label: "Аватар", accept: [FileAccept.IMAGE_ALL] },
    ];

    const form = ref<Record<string, any>>({});
    const formRef = ref<BcFormCreateExpose>();
    const submitted = ref<string>("");

    function onSubmit(v: Record<string, any>) {
        submitted.value = JSON.stringify(v, null, 2);
    }

    // модалка
    const modalRef = ref<any>();
    const modalForm = ref<Record<string, any>>({});
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 720px">
        <header>
            <h1>BcFormCreate <span class="src">form/form-create</span></h1>
            <p class="muted">форма из схемы (input/select/checkbox/file) + <code>BcFormModal</code></p>
        </header>

        <section class="flex-col gap-8">
            <h3>BcFormCreate</h3>
            <BcFormCreate ref="formRef" v-model="form" :schema="schema" submit-text="Отправить" @submit="onSubmit" />
            <div class="flex gap-8">
                <button @click="formRef?.validate()">validate()</button>
                <button @click="formRef?.reset()">reset()</button>
            </div>
            <p class="muted">model: <code>{{ JSON.stringify(form) }}</code></p>
            <pre v-if="submitted" class="out">{{ submitted }}</pre>
        </section>

        <section class="flex-col gap-8">
            <h3>BcFormModal</h3>
            <button @click="modalRef?.open()">открыть модалку с формой</button>
            <BcFormModal
                ref="modalRef"
                v-model="modalForm"
                :schema="schema"
                title="Новый пользователь"
                @submit="(v: any) => (submitted = JSON.stringify(v, null, 2))"
            />
        </section>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    section h3 { margin: 0; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
    .out { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 0.8rem; overflow: auto; }
</style>

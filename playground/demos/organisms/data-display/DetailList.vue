<script setup lang="ts">
    import { ref } from "vue";
    import { BcDetailList, type DetailField, type BcDetailListExpose } from "@bibizyanki/bc-vue-ui";

    const user = ref<Record<string, unknown>>({
        name: "Алексей Иванов",
        email: "alex@example.com",
        role: "Администратор",
        phone: "+7 701 000 00 00",
    });

    const fields: DetailField[] = [
        { key: "name", label: "Имя", editable: true, inputProps: { required: true, minLen: 2 } },
        { key: "email", label: "Email", editable: true, inputProps: { email: true } },
        { key: "phone", label: "Телефон", editable: true },
        { key: "role", label: "Роль" },
    ];

    const ref_ = ref<BcDetailListExpose>();
    const loading = ref(false);

    // @save(changes, done, fail)
    function onSave(changes: Record<string, unknown>, done: () => void, fail: (m?: string) => void) {
        setTimeout(() => {
            Object.assign(user.value, changes);
            done();
        }, 700);
    }
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcDetailList <span class="src">data-display/detail-list</span></h1>
            <p class="muted">просмотр записи + инлайн-редактирование полей; <code>@save(changes, done, fail)</code></p>
        </header>

        <section class="flex-col gap-8">
            <div class="flex gap-8">
                <button @click="ref_?.open()">open()</button>
                <button @click="ref_?.open({ edit: true })">open({ edit: true })</button>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="loading" /> loading</label>
            </div>
            <BcDetailList
                ref="ref_"
                :fields="fields"
                :data="user"
                title="Профиль"
                editable
                :loading="loading"
                @save="onSave"
            />
            <p class="muted">data = <code>{{ JSON.stringify(user) }}</code></p>
        </section>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; word-break: break-all; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
</style>

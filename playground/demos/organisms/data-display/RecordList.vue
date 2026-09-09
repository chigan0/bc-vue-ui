<script setup lang="ts">
    import { ref } from "vue";
    import { BcRecordList, type ColumnDef } from "@bibizyanki/bc-vue-ui";

    type Account = { bank_name: string; account: string; bik: string };

    const accounts = ref<Account[]>([
        { bank_name: "Kaspi", account: "KZ12 3456 7890", bik: "CASPKZKA" },
    ]);

    const columns: ColumnDef<Account>[] = [
        { key: "bank_name", label: "Банк" },
        { key: "account", label: "Счёт" },
        { key: "bik", label: "БИК" },
    ];

    const listRef = ref<any>();
    const savedLog = ref<string[]>([]);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcRecordList <span class="src">data-display/record-list</span></h1>
            <p class="muted">CRUD-список карточек, редактирование через боковую модалку, <code>v-model</code> = массив</p>
        </header>

        <section class="flex-col gap-8">
            <div class="flex gap-8">
                <button @click="listRef?.openAdd()">openAdd()</button>
                <button @click="listRef?.openEdit(0)">openEdit(0)</button>
            </div>

            <BcRecordList
                ref="listRef"
                v-model="accounts"
                :columns="columns"
                title="Банковские счета"
                add-label="Добавить счёт"
                @saved="(d: any, isEdit: boolean) => savedLog.unshift(isEdit ? `изменён ${d.bank_name}` : `добавлен ${d.bank_name}`)"
            >
                <template #form="{ model }">
                    <label class="fld">Банк <input v-model="model.bank_name" /></label>
                    <label class="fld">Счёт <input v-model="model.account" /></label>
                    <label class="fld">БИК <input v-model="model.bik" /></label>
                </template>
            </BcRecordList>

            <p class="muted">model = <code>{{ JSON.stringify(accounts) }}</code></p>
            <ul class="log"><li v-for="(l, i) in savedLog" :key="i">{{ l }}</li></ul>
        </section>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; word-break: break-all; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
    .fld { display: flex; flex-direction: column; gap: 4px; font-size: 0.9rem; }
    .fld input { padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
    .log { margin: 0; padding-left: 18px; font-size: 0.85rem; color: #374151; }
</style>

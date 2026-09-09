<script setup lang="ts">
    import { ref } from "vue";
    import { BcPagination } from "@bibizyanki/bc-vue-ui";

    const page = ref(1);
    const totalPages = ref(20);
    const siblingCount = ref(1);
    const boundaryCount = ref(2);
    const changeLog = ref<number[]>([]);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcPagination <span class="src">navigation/pagination</span></h1>
            <p class="muted">умное сворачивание номеров через DOTS, <code>v-model</code> = номер страницы</p>
        </header>

        <section class="flex-col gap-8">
            <h3>настройки</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 120px">totalPages</span>
                <input type="range" min="1" max="50" v-model.number="totalPages" /> <b>{{ totalPages }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 120px">siblingCount</span>
                <input type="range" min="0" max="4" v-model.number="siblingCount" /> <b>{{ siblingCount }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <span style="width: 120px">boundaryCount</span>
                <input type="range" min="0" max="4" v-model.number="boundaryCount" /> <b>{{ boundaryCount }}</b>
            </label>
        </section>

        <section class="flex-col gap-8">
            <h3>результат</h3>
            <BcPagination
                v-model="page"
                :total-pages="totalPages"
                :sibling-count="siblingCount"
                :boundary-count="boundaryCount"
                @change="(p: number) => changeLog.unshift(p)"
            />
            <p class="muted">
                текущая = <b>{{ page }}</b> из {{ totalPages }} ·
                @change: {{ changeLog.slice(0, 8).join(" · ") || "—" }}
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
</style>

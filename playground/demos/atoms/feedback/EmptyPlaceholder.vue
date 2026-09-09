<script setup lang="ts">
    import { ref } from "vue";
    import { BcEmptyPlaceholder } from "@bibizyanki/bc-vue-ui";

    const width = ref(280);
    const gap = ref(32);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcEmptyPlaceholder <span class="src">feedback/empty-placeholder</span></h1>
            <p class="muted">заглушка пустого состояния — иллюстрация + заголовок + подзаголовок + слот</p>
        </header>

        <section class="flex-col gap-8">
            <h3>по умолчанию (тексты из i18n <code>bc.table.*</code>)</h3>
            <div class="box">
                <BcEmptyPlaceholder />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>свои <code>title</code> / <code>subtitle</code></h3>
            <div class="box">
                <BcEmptyPlaceholder
                    title="Нет данных"
                    subtitle="Попробуйте изменить фильтры или добавьте первую запись"
                />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3><code>:illustration="null"</code> — без картинки</h3>
            <div class="box">
                <BcEmptyPlaceholder :illustration="null" title="Пусто" subtitle="Совсем" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3><code>illustrationWidth</code> / <code>gap</code></h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center">
                    <span style="width: 130px">illustrationWidth</span>
                    <input type="range" min="120" max="400" v-model.number="width" /> <b>{{ width }}</b>
                </label>
                <label class="flex gap-8 align-center">
                    <span style="width: 40px">gap</span>
                    <input type="range" min="8" max="64" v-model.number="gap" /> <b>{{ gap }}</b>
                </label>
            </div>
            <div class="box">
                <BcEmptyPlaceholder :illustration-width="width" :gap="gap" title="Настраиваемый размер" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>со слотом (действие)</h3>
            <div class="box">
                <BcEmptyPlaceholder title="Список пуст" subtitle="Создайте первый элемент">
                    <button class="cta">Создать</button>
                </BcEmptyPlaceholder>
            </div>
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

    .box {
        border: 1px dashed #cbd5e1;
        border-radius: 10px;
        padding: 24px;
    }
    .cta {
        padding: 8px 18px;
        border: none;
        border-radius: 8px;
        background: #2563eb;
        color: #fff;
        cursor: pointer;
    }
</style>

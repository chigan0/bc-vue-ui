<script setup lang="ts">
    import { ref } from "vue";
    import { Skeleton } from "@bibizyanki/bc-vue-ui";

    const loading = ref(true);
    const width = ref("240px");
    const height = ref("20px");
    const radius = ref("8px");
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>Skeleton <span class="src">feedback/skeleton</span></h1>
            <p class="muted">shimmer-заглушка с <code>delay</code>, слот = реальный контент когда <code>isLoading=false</code></p>
        </header>

        <label class="flex gap-8 align-center">
            <input type="checkbox" v-model="loading" /> <span>isLoading (для всех ниже)</span>
        </label>

        <section class="flex-col gap-8">
            <h3>одиночный <code>Skeleton</code></h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center">w <input v-model="width" style="width:80px" /></label>
                <label class="flex gap-8 align-center">h <input v-model="height" style="width:80px" /></label>
                <label class="flex gap-8 align-center">r <input v-model="radius" style="width:80px" /></label>
            </div>
            <div class="box">
                <Skeleton :is-loading="loading" :width="width" :height="height" :radius="radius">
                    <span>Загруженный контент</span>
                </Skeleton>
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>карточка из нескольких <code>Skeleton</code></h3>
            <div class="box" style="display:flex; gap:16px; align-items:center">
                <Skeleton :is-loading="loading" width="48px" height="48px" radius="50%" />
                <div style="flex:1; display:flex; flex-direction:column; gap:8px">
                    <Skeleton :is-loading="loading" width="60%" height="14px" />
                    <Skeleton :is-loading="loading" width="90%" height="14px" />
                    <Skeleton :is-loading="loading" width="72px" height="20px" radius="10px" />
                </div>
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>картинка-плейсхолдер</h3>
            <div class="box" style="max-width:320px">
                <Skeleton :is-loading="loading" width="100%" height="160px" radius="12px" />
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
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 16px; }
</style>

<script setup lang="ts">
    import { ref } from "vue";
    import { BcCopyWrapper, BcCopyWrapperPosition } from "@bibizyanki/bc-vue-ui";

    const copyPos = ref<BcCopyWrapperPosition>(BcCopyWrapperPosition.CenterRight);
    const alwaysVisible = ref(false);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcCopyWrapper <span class="src">feedback/copy</span></h1>
            <p class="muted">кнопка копирования по hover, галочка на 2с после копии</p>
        </header>

        <div class="flex gap-24 align-center">
            <label class="flex gap-8 align-center">
                <span style="width: 80px">position</span>
                <select v-model="copyPos">
                    <option :value="BcCopyWrapperPosition.CenterRight">CenterRight</option>
                    <option :value="BcCopyWrapperPosition.CenterLeft">CenterLeft</option>
                </select>
            </label>
            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="alwaysVisible" />
                <span>alwaysVisible</span>
            </label>
        </div>

        <div class="flex-col gap-12" style="max-width: 420px">
            <BcCopyWrapper
                :content="'ключ-из-content-пропа'"
                :position="copyPos"
                :always-visible="alwaysVisible"
            >
                <span>content задан явно → копируется он</span>
            </BcCopyWrapper>

            <BcCopyWrapper :position="copyPos" :always-visible="alwaysVisible">
                <span>content не задан → копируется innerText слота</span>
            </BcCopyWrapper>

            <BcCopyWrapper
                tag="code"
                :content="42"
                :gap="16"
                :position="copyPos"
                :always-visible="alwaysVisible"
            >
                tag=code, content=42, gap=16
            </BcCopyWrapper>
        </div>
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
</style>

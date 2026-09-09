<script setup lang="ts">
    import { ref } from "vue";
    import {
        BcFileUpload,
        FileAccept,
        type BcFileUploadExpose,
    } from "@bibizyanki/bc-vue-ui";

    const uploaderRef = ref<BcFileUploadExpose>();

    const multiple = ref(true);
    const maxSize = ref(5);
    const maxFiles = ref(4);
    const disabled = ref(false);
    const hideDropzone = ref(false);
    const allowDuplicates = ref(false);

    const lastSelect = ref<string[]>([]);
    function onSelect(files: File[]) {
        lastSelect.value = files.map((f) => f.name);
    }
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcFileUpload <span class="src">form/file-upload</span></h1>
            <p class="muted">drag &amp; drop, валидация формата/размера/кол-ва, превью, список</p>
        </header>

        <section class="flex-col gap-8">
            <h3>настройки</h3>
            <div class="grid">
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="multiple" /> <span>multiple</span>
                </label>
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="disabled" /> <span>disabled</span>
                </label>
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="hideDropzone" /> <span>hideDropzone</span>
                </label>
                <label class="flex gap-8 align-center">
                    <input type="checkbox" v-model="allowDuplicates" /> <span>allowDuplicates</span>
                </label>
                <label class="flex gap-8 align-center">
                    <span style="width: 70px">maxSize MB</span>
                    <input type="range" min="0.5" max="20" step="0.5" v-model.number="maxSize" /> <b>{{ maxSize }}</b>
                </label>
                <label class="flex gap-8 align-center">
                    <span style="width: 70px">maxFiles</span>
                    <input type="range" min="1" max="8" v-model.number="maxFiles" /> <b>{{ maxFiles }}</b>
                </label>
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>image + pdf</h3>
            <BcFileUpload
                ref="uploaderRef"
                :accept="[FileAccept.IMAGE_ALL, FileAccept.PDF]"
                :multiple="multiple"
                :max-size="maxSize"
                :max-files="maxFiles"
                :disabled="disabled"
                :hide-dropzone="hideDropzone"
                :allow-duplicates="allowDuplicates"
                @select="onSelect"
            />
            <div class="flex gap-8">
                <button @click="uploaderRef?.open()">open()</button>
                <button @click="uploaderRef?.reset()">reset()</button>
            </div>
            <p class="muted">
                последний @select: {{ lastSelect.join(" · ") || "—" }}
            </p>
            <p class="muted">expose.files: {{ Object.keys(uploaderRef?.files ?? {}).length }} шт.</p>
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

    .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px 24px;
    }
    button {
        padding: 4px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        cursor: pointer;
        font-size: 0.85rem;
    }
</style>

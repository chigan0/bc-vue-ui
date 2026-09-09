<script setup lang="ts">
    import { ref } from "vue";
    import { BcBtn, BcIconBtn, BcDotsBtn } from "@bibizyanki/bc-vue-ui";

    // --- BcBtn ---------------------------------------------------
    const loading = ref(false);
    const loadingMode = ref<"replace" | "inline">("replace");
    const isNotAllowed = ref(false);
    const clicks = ref(0);

    function onBtnClick() {
        clicks.value++;
    }

    function simulateLoad() {
        loading.value = true;
        setTimeout(() => (loading.value = false), 2000);
    }

    // --- BcIconBtn ---------------------------------------------------
    const iconPosition = ref<"left" | "right" | "top" | "bottom">("left");
    const iconSize = ref(20);
    const gap = ref(8);
    const withText = ref(true);
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>Button <span class="src">action/button</span></h1>
            <p class="muted">BcBtn · BcIconBtn · BcDotsBtn</p>
        </header>

        <!-- BcBtn -->
        <section class="flex-col gap-12">
            <bc-btn style="border: 1px solid red;">
                Hello BC Btn
            </bc-btn>

            <h3>BcBtn</h3>

            <div class="flex gap-8 align-center">
                <BcBtn
                    :loading="loading"
                    :loading-mode="loadingMode"
                    :is-not-allowed="isNotAllowed"
                    class="demo-btn"
                    @click="onBtnClick"
                >
                    Кнопка
                </BcBtn>
                <span class="muted">кликов: {{ clicks }}</span>
            </div>

            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="loading" />
                <span>loading</span>
            </label>

            <label class="flex gap-8 align-center">
                <span style="width: 120px">loadingMode</span>
                <select v-model="loadingMode">
                    <option value="replace">replace</option>
                    <option value="inline">inline</option>
                </select>
            </label>

            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="isNotAllowed" />
                <span>isNotAllowed (клик не должен считаться)</span>
            </label>

            <div>
                <BcBtn class="demo-btn" @click="simulateLoad">
                    2 сек загрузки (демо loading)
                </BcBtn>
            </div>
        </section>

        <!-- BcIconBtn -->
        <section class="flex-col gap-12">
            <h3>BcIconBtn</h3>

            <div class="flex gap-8 align-center">
                <BcIconBtn
                    :icon-size="iconSize"
                    :gap="gap"
                    :icon-position="iconPosition"
                    class="demo-btn"
                >
                    <template #icon>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                        </svg>
                    </template>
                    <template v-if="withText">Добавить</template>
                </BcIconBtn>
            </div>

            <label class="flex gap-8 align-center">
                <span style="width: 120px">iconPosition</span>
                <select v-model="iconPosition">
                    <option>left</option>
                    <option>right</option>
                    <option>top</option>
                    <option>bottom</option>
                </select>
            </label>

            <label class="flex gap-8 align-center">
                <span style="width: 120px">iconSize</span>
                <input type="range" min="12" max="40" v-model.number="iconSize" />
                <b>{{ iconSize }}</b>
            </label>

            <label class="flex gap-8 align-center">
                <span style="width: 120px">gap</span>
                <input type="range" min="0" max="24" v-model.number="gap" />
                <b>{{ gap }}</b>
            </label>

            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="withText" />
                <span>с текстом (выкл — icon-only)</span>
            </label>
        </section>

        <!-- BcDotsBtn -->
        <section class="flex-col gap-12">
            <h3>BcDotsBtn</h3>
            <div class="flex gap-16 align-center">
                <BcDotsBtn />
                <BcDotsBtn class="dots-custom" />
                <span class="muted">вторая — с переопределёнными --dot-* / --bg-cl</span>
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
    .muted { color: #6b7280; font-size: 0.9rem; }

    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    section h3 { margin: 0; }

    /* базовых стилей кнопки в ките нет — задаём тут, чтобы было видно состояния */
    .demo-btn {
        padding: 8px 16px;
        border: 1px solid #2563eb;
        border-radius: 8px;
        background: #2563eb;
        color: #fff;
        cursor: pointer;
        font-size: 0.9rem;
    } 

    .dots-custom {
        --bc-dots-btn-bg: #111827;
        --bc-dots-btn-border: 1px solid #111827;
        --bc-dots-btn-dot-cl: #fff;
        --bc-dots-btn-dot-w: 4px;
        --bc-dots-btn-dot-h: 4px;
    }
</style>

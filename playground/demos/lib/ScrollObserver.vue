<script setup lang="ts">
    import { ref } from "vue";
    import { BcScrollObserver } from "@bibizyanki/bc-vue-ui";

    const offset = ref(150);
    const triggered = ref(false);
    const count = ref(0);

    function onTrigger() {
        triggered.value = true;
        count.value++;
    }
    function onUntrigger() {
        triggered.value = false;
    }
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcScrollObserver <span class="src">lib/scroll</span></h1>
            <p class="muted">
                наблюдает за скроллом источника (<code>window</code> / элемент / селектор),
                на <code>triggerOffset</code> даёт enter/leave — события <code>trigger</code> / <code>untrigger</code>
                + класс <code>activeClass</code> на обёртке слота.
            </p>
        </header>

        <section class="flex-col gap-8">
            <label class="flex gap-8 align-center">
                <span style="width: 110px">triggerOffset</span>
                <input type="range" min="0" max="400" step="10" v-model.number="offset" /> <b>{{ offset }}</b>
            </label>
            <p class="muted">
                состояние: <b :class="triggered ? 'on' : 'off'">{{ triggered ? "triggered" : "idle" }}</b>
                · trigger сработал <b>{{ count }}</b> раз
            </p>
        </section>

        <section class="flex-col gap-8">
            <h3>скролль контейнер ниже</h3>
            <div id="scrollbox" class="scrollbox">
                <BcScrollObserver
                    :scroll-target="'#scrollbox'"
                    :trigger-offset="offset"
                    active-class="past-offset"
                    @trigger="onTrigger"
                    @untrigger="onUntrigger"
                >
                    <div class="tall">
                        <div class="marker" :style="{ top: offset + 'px' }">↑ triggerOffset = {{ offset }}px</div>
                        <p v-for="i in 40" :key="i">строка {{ i }}</p>
                    </div>
                </BcScrollObserver>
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

    .on { color: #16a34a; }
    .off { color: #9ca3af; }

    .scrollbox {
        height: 300px;
        overflow-y: auto;
        border: 1px solid #e3e6ea;
        border-radius: 10px;
        position: relative;
    }
    .tall { padding: 12px 16px; }
    .tall p { margin: 6px 0; }

    .marker {
        position: absolute;
        left: 16px;
        color: #2563eb;
        font-size: 0.8rem;
        border-top: 1px dashed #2563eb;
        padding-top: 2px;
    }

    /* activeClass, который вешает обсёрвер на обёртку слота */
    :deep(.past-offset) {
        outline: 2px solid #16a34a;
        outline-offset: -2px;
        border-radius: 6px;
    }
</style>

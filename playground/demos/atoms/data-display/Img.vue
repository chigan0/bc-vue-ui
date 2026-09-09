<script setup lang="ts">
    import { ref, computed } from "vue";
    import { BcImg } from "@bibizyanki/bc-vue-ui";

    // picsum — стандартный dev-плейсхолдер для картинок
    const seed = ref(1);
    const src = computed(() => `https://picsum.photos/seed/bcimg-${seed.value}/480/280`);
    const brokenSrc = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1sgZevy2Y_7IncvbQ5H8fWnq-XoD_X3VnLGel1diO0OkDUqUcfuDi8-Bp8uw3U9LSOM4sQTATG1jmseeGeHCvpz11stzydlJ-mR-0xQkQqQ&s=10";
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px"> 
        <header>
            <h1>BcImg <span class="src">data-display/img</span></h1>
            <p class="muted">
                lazy через IntersectionObserver + shimmer-плейсхолдер пока грузится.
                <code>inheritAttrs: false</code> — width/height/alt/class летят на <code>&lt;img&gt;</code>.
            </p>
        </header>

        <section class="flex-col gap-8">
            <h3>загрузка + shimmer</h3>
            <button @click="seed++">сменить src (перезапустить загрузку)</button>
            <div class="box">
                <BcImg :src="src" width="480" height="280" alt="случайная картинка" />
            </div>
            <p class="muted">src = <code>{{ src }}</code></p>
        </section>

        <section class="flex-col gap-8">
            <h3>битый src — остаётся плейсхолдер (onerror → isLoaded)</h3>
            <div class="box">
                <BcImg :src="brokenSrc" width="480" height="120" alt="битая ссылка" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>кастомный shimmer через CSS-переменные</h3>
            <div class="box tinted">
                <BcImg :src="`https://picsum.photos/seed/tinted-${seed}/480/160`" width="480" height="160" />
            </div>
            <p class="muted"><code>--skeleton-color</code>, <code>--skeleton-shine</code>, <code>--skeleton-radius</code></p>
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
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; word-break: break-all; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    section h3 { margin: 0; }
    button {
        padding: 4px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        cursor: pointer;
        font-size: 0.85rem;
        width: max-content;
    }
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 12px; display: inline-flex; }
    .tinted {
        --skeleton-color: #d1fae5;
        --skeleton-shine: rgba(16, 185, 129, 0.35);
        --skeleton-radius: 12px;
    }
</style>

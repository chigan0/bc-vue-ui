<script setup lang="ts">
    import { ref, h, onMounted, defineComponent } from "vue";
    import { BcTabs, BcTabSwitcher, type MemoryType } from "@bibizyanki/bc-vue-ui";

    // --- BcTabs (только бар, контент — на родителе) ---
    const tabItems = [
        { key: "all", placeholder: "Все" },
        { key: "active", placeholder: "Активные" },
        { key: "archive", placeholder: "Архив" },
    ];
    const tab = ref("all");
    const memory = ref<MemoryType | "">("");
    const changeLog = ref<string[]>([]);

    // --- BcTabSwitcher (со слот-контентом) ---
    const swTabs = [
        { key: "profile", label: "Профиль" },
        { key: "security", label: "Безопасность" },
        { key: "billing", label: "Оплата" },
    ];
    const sw = ref("profile");
    const lazy = ref(true);
    const keepAlive = ref(false);

    // счётчик МОНТИРОВАНИЙ (не рендеров) — в onMounted, без мутаций во время рендера
    const mounts = ref<Record<string, number>>({ profile: 0, security: 0, billing: 0 });

    const Panel = defineComponent({
        props: { title: { type: String, required: true }, tabKey: { type: String, required: true } },
        setup(props) {
            onMounted(() => (mounts.value[props.tabKey] += 1));
            return () =>
                h("div", { class: "box" }, `${props.title} — монтирований: ${mounts.value[props.tabKey]}`);
        },
    });
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>Tabs <span class="src">navigation/tabs</span></h1>
            <p class="muted">
                <code>BcTabs</code> — только бар (+ память в URL/localStorage);
                <code>BcTabSwitcher</code> — бар + слот-контент с lazy/keepAlive
            </p>
        </header>

        <!-- BcTabs -->
        <section class="flex-col gap-8">
            <h3>BcTabs</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 70px">memory</span>
                <select v-model="memory">
                    <option value="">нет</option>
                    <option value="url">url</option>
                    <option value="localStorage">localStorage</option>
                </select>
            </label>
            <BcTabs
                v-model="tab"
                :items="tabItems"
                :memory="memory || undefined"
                memory-key="demo-tabs"
                @change="(k: string) => changeLog.unshift(k)"
            />
            <div class="box">
                <div v-if="tab === 'all'">Контент: все записи</div>
                <div v-else-if="tab === 'active'">Контент: только активные</div>
                <div v-else>Контент: архив</div>
            </div>
            <p class="muted">modelValue = <b>{{ tab }}</b> · @change: {{ changeLog.slice(0, 6).join(" · ") || "—" }}</p>
        </section>

        <!-- BcTabSwitcher -->
        <section class="flex-col gap-8">
            <h3>BcTabSwitcher</h3>
            <div class="flex gap-16">
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="lazy" /> lazy</label>
                <label class="flex gap-8 align-center"><input type="checkbox" v-model="keepAlive" /> keepAlive</label>
            </div>
            <BcTabSwitcher v-model="sw" :tabs="swTabs" :lazy="lazy" :keep-alive="keepAlive">
                <template #profile><Panel title="Профиль" tab-key="profile" /></template>
                <template #security><Panel title="Безопасность" tab-key="security" /></template>
                <template #billing><Panel title="Оплата" tab-key="billing" /></template>
            </BcTabSwitcher>
            <p class="muted">
                active = <b>{{ sw }}</b> ·
                <code>lazy</code> — панель не монтируется, пока не открыл;
                <code>keepAlive</code> — открытые панели остаются в DOM (счётчик не растёт при возврате)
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
    .box { border: 1px dashed #cbd5e1; border-radius: 10px; padding: 16px; }
</style>

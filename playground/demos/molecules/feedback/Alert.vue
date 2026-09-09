<script setup lang="ts">
    import { ref, reactive } from "vue";
    import {
        BcBtn,
        BcAlertContainer,
        useBcAlert,
        AlertPosition,
        type AlertPositionU
    } from "@bibizyanki/bc-vue-ui";

    // ============================================================
    //  useBcAlert() — синглтон, состояние общее для всего приложения.
    //  Контейнер (<BcAlertContainer/>) монтируется ОДИН раз,
    //  а вызывать success/error/... можно откуда угодно.
    // ============================================================
    const alert = useBcAlert();
    const { count, hasAlerts } = alert;

    // --- Настройки контейнера ------------------------------------
    const position = ref<AlertPositionU>(AlertPosition.TOP_RIGHT);
    const maxAlerts = ref(5);

    const positions = [
        { key: AlertPosition.TOP_RIGHT, label: "top-right" },
        { key: AlertPosition.TOP_LEFT, label: "top-left" },
        { key: AlertPosition.BOTTOM_RIGHT, label: "bottom-right" },
        { key: AlertPosition.BOTTOM_LEFT, label: "bottom-left" },
    ];

    // --- Опции конкретного вызова (AlertOptions) ----------------
    const opts = reactive({
        duration: 5000,   // мс до авто-закрытия
        persistent: false, // true — висит, пока не закроют руками
        withSub: false,    // добавить subMessage
    });

    const sub = "Дополнительная строка пояснения под заголовком";

    function fire(type: "success" | "error" | "warning" | "info") {
        alert[type](`${type.toUpperCase()} — ${new Date().toLocaleTimeString()}`, {
            duration: opts.duration,
            persistent: opts.persistent,
            subMessage: opts.withSub ? sub : undefined,
        });
    }

    // --- Демонстрация возвращаемого id + ручное управление ------
    let lastId = "";
    function fireAndKeepId() {
        lastId = alert.info("Этот alert можно убрать по id", { persistent: true });
    }
    function removeLast() {
        if (lastId) alert.remove(lastId);
        lastId = "";
    }

    // --- Сценарий "залить лимит" -------------------------------
    function flood() {
        for (let i = 1; i <= 8; i++) {
            alert.warning(`Сообщение #${i} (лимит контейнера — ${maxAlerts.value})`);
        }
    }
</script>

<template>
    <!-- Контейнер: один на всё приложение. position / maxAlerts — реактивны. -->
    <BcAlertContainer :position="position" :max-alerts="maxAlerts" />

    <div class="flex-col gap-24" style="max-width: 720px">
        <header class="demo__head">
            <h1>Alert <span class="demo__src">feedback/alert</span></h1>
            <p class="demo__status">
                Активных уведомлений: <b>{{ count }}</b>
                <template v-if="hasAlerts">
                    ·
                    <a href="#" @click.prevent="alert.clearAll()">очистить все</a>
                </template>
            </p>
        </header>

        <!-- 1. Типы -->
        <section class="flex-col gap-8">
            <h3>Типы</h3>
            <div class="flex gap-8">
                <BcBtn @click="fire('success')">success</BcBtn>
                <BcBtn @click="fire('error')">error</BcBtn>
                <BcBtn @click="fire('warning')">warning</BcBtn>
                <BcBtn @click="fire('info')">info</BcBtn>
            </div>
        </section>

        <!-- 2. AlertOptions -->
        <section class="flex-col gap-8">
            <h3>Опции вызова (<code>AlertOptions</code>)</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 160px">duration (мс)</span>
                <input type="range" min="1000" max="15000" step="500" v-model.number="opts.duration" />
                <b>{{ opts.duration }}</b>
            </label>
            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="opts.persistent" />
                <span>persistent — без авто-закрытия (таймер не запускается)</span>
            </label>
            <label class="flex gap-8 align-center">
                <input type="checkbox" v-model="opts.withSub" />
                <span>subMessage — вторая строка</span>
            </label>
        </section>

        <!-- 3. Позиция контейнера -->
        <section class="flex-col gap-8">
            <h3>Позиция контейнера (<code>position</code>)</h3>
            <div class="flex gap-8">
                <BcBtn
                    v-for="p in positions"
                    :key="p.key"
                    @click="position = p.key"
                >
                    {{ p.label }}{{ position === p.key ? " ✓" : "" }}
                </BcBtn>
            </div>
        </section>

        <!-- 4. Лимит -->
        <section class="flex-col gap-8">
            <h3>Лимит (<code>maxAlerts</code> + внутренний MAX_ALERTS=5)</h3>
            <label class="flex gap-8 align-center">
                <span style="width: 160px">maxAlerts</span>
                <input type="range" min="1" max="8" v-model.number="maxAlerts" />
                <b>{{ maxAlerts }}</b>
            </label>
            <div>
                <BcBtn @click="flood">выбросить 8 подряд</BcBtn>
            </div>
            <p style="font-size: 0.85em">
                Композабл сам удаляет самый старый при переполнении (MAX_ALERTS=5),
                а <code>maxAlerts</code> контейнера ограничивает сколько из них видно.
            </p>
        </section>

        <!-- 5. id + ручное управление -->
        <section class="flex-col gap-8">
            <h3>Возврат id · <code>remove(id)</code></h3>
            <div class="flex gap-8">
                <BcBtn @click="fireAndKeepId">создать (persistent, запомнить id)</BcBtn>
                <BcBtn @click="removeLast">удалить его по id</BcBtn>
            </div>
        </section>
    </div>
</template>

<style scoped>
    .demo__head h1 {
        margin: 0;
        font-size: 1.6rem;
        display: flex;
        align-items: baseline;
        gap: 10px;
    }

    .demo__src {
        font: 0.8rem/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        color: #6b7280;
        background: #f7f8fa;
        border: 1px solid #e3e6ea;
        border-radius: 6px;
        padding: 3px 6px;
    }

    .demo__status {
        margin: 6px 0 0;
        color: #6b7280;
        font-size: 0.9rem;
    }
    .demo__status a { color: inherit; }
</style>

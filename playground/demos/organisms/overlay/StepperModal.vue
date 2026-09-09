<script setup lang="ts">
    import { ref } from "vue";
    import { BcStepperModal, type StepperStep, type BcStepperModalExpose } from "@bibizyanki/bc-vue-ui";

    const modalRef = ref<BcStepperModalExpose>();
    const data = ref<Record<string, any>>({ name: "", plan: "" });
    const submitted = ref("");

    const steps: StepperStep[] = [
        { key: "info", title: "Данные" },
        {
            key: "plan",
            title: "Тариф",
            // гейт перехода вперёд
            action: () => {
                if (!data.value.plan) {
                    alert("Выбери тариф, чтобы продолжить");
                    return false;
                }
                return true;
            },
        },
        { key: "confirm", title: "Подтверждение" },
    ];

    function onSubmit(v: Record<string, any>) {
        submitted.value = JSON.stringify(v);
    }
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 640px">
        <header>
            <h1>BcStepperModal <span class="src">overlay/stepper-modal</span></h1>
            <p class="muted">модалка с шагами, <code>action</code> гейтит переход вперёд, <code>v-model</code> копит данные</p>
        </header>

        <section class="flex-col gap-8">
            <button @click="modalRef?.open()">открыть визард</button>
            <div class="flex gap-8">
                <button @click="modalRef?.goToStep('plan')">goToStep('plan')</button>
                <button @click="modalRef?.reset()">reset()</button>
            </div>
            <p class="muted">model = <code>{{ JSON.stringify(data) }}</code> · submit: <b>{{ submitted || "—" }}</b></p>
        </section>

        <BcStepperModal
            ref="modalRef"
            v-model="data"
            :steps="steps"
            title="Мастер настройки"
            @submit="onSubmit"
        >
            <template #info>
                <label class="fld">Имя <input v-model="data.name" /></label>
            </template>
            <template #plan>
                <label class="fld">Тариф
                    <select v-model="data.plan">
                        <option value="">—</option>
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                    </select>
                </label>
            </template>
            <template #confirm>
                <p>Имя: <b>{{ data.name || "—" }}</b></p>
                <p>Тариф: <b>{{ data.plan || "—" }}</b></p>
            </template>
        </BcStepperModal>
    </div>
</template>

<style scoped>
    .src { font: 0.8rem/1 ui-monospace, Menlo, Consolas, monospace; color: #6b7280; background: #f7f8fa; border: 1px solid #e3e6ea; border-radius: 6px; padding: 3px 6px; }
    .muted { color: #6b7280; font-size: 0.9rem; margin: 0; }
    h1 { margin: 0; font-size: 1.6rem; display: flex; align-items: baseline; gap: 10px; }
    button { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; font-size: 0.85rem; }
    .fld { display: flex; flex-direction: column; gap: 4px; font-size: 0.9rem; }
    .fld input, .fld select { padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
</style>

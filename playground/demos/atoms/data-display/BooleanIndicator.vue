<script setup lang="ts">
    import { BcBooleanIndicator, EIndicatorVariant } from "@bibizyanki/bc-vue-ui";

    // normalizeBoolean: number → !==0; string → true|1|yes|y|да, false|0|no|n|нет|"" → false
    const samples = [
        true, false, 1, 0,
        "true", "false", "yes", "нет", "", "1", "abc", null, undefined,
    ];
</script>

<template>
    <div class="flex-col gap-24" style="max-width: 760px">
        <header>
            <h1>BcBooleanIndicator <span class="src">data-display/boolean-indicator</span></h1>
            <p class="muted"><code>value: BooleanLike</code> нормализуется через <code>normalizeBoolean</code></p>
        </header>

        <section class="flex-col gap-8">
            <h3>variant = <code>ICON</code> (по умолчанию)</h3>
            <div class="row">
                <BcBooleanIndicator :value="true" />
                <BcBooleanIndicator :value="false" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>variant = <code>DOT</code> (пульсирующая точка)</h3>
            <div class="row">
                <BcBooleanIndicator :value="true" :variant="EIndicatorVariant.DOT" />
                <BcBooleanIndicator :value="false" :variant="EIndicatorVariant.DOT" />
            </div>
        </section>

        <section class="flex-col gap-8">
            <h3>нормализация <code>BooleanLike</code></h3>
            <table class="tbl">
                <tr v-for="(s, i) in samples" :key="i">
                    <td><code>{{ s === "" ? '""' : String(s) }}</code> <span class="muted">({{ typeof s }})</span></td>
                    <td><BcBooleanIndicator :value="s" /></td>
                    <td><BcBooleanIndicator :value="s" :variant="EIndicatorVariant.DOT" /></td>
                </tr>
            </table>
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
    .row { display: flex; gap: 20px; align-items: center; }
    .tbl { border-collapse: collapse; }
    .tbl td { padding: 6px 20px 6px 0; vertical-align: middle; }
</style>

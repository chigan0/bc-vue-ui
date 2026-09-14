<script setup lang="ts">
	import { ref } from "vue";
	import { t } from "../../../core/i18n";
	import { Modal as BcModal } from "../../../molecules/overlay/modal";
	import { BcBtn } from "../../../atoms/action/button";
	import { EModalVariant } from "../../../molecules/overlay/modal";
	import { CheckIcon } from "@heroicons/vue/24/solid";
	import { useStepperModal } from "./useStepperModal";
	import type { 
		BcStepperModalProps, 
		BcStepperModalEmits, 
		BcStepperModalExpose 
	} from "./types";

	const props = withDefaults(defineProps<BcStepperModalProps>(), {
		modelValue: () => ({}),
		title:      		undefined,
		nextText:   		undefined,
		backText:   		undefined,
		submitText: 		undefined,
		loading:    		false,
		submitPending: 		false,
		confirmClose:      	false,
		confirmTitle:      	undefined,
		confirmSubtitle:   	undefined,
		confirmCloseText:  	undefined,
		confirmCancelText: 	undefined,
	});

	const emit = defineEmits<BcStepperModalEmits>();

	const modalRef = ref<InstanceType<typeof BcModal>>();

	const {
		stepIndex,
		currentStep,
		isFirst,
		isLast,
		pending,
		isStepReachable,
		goToStep,
		goToStepByKey,
		next,
		back,
		submit,
		reset: resetSteps,
	} = useStepperModal(() => props.steps, () => props.modelValue, emit);

	const updateModel = (patch: Record<string, any>) => {
		emit('update:modelValue', { ...props.modelValue, ...patch });
	};

	const open = () => modalRef.value?.switchModal(true);
	const close = () => {
		modalRef.value?.switchModal(false);
		emit('close');
	};

	const reset = () => resetSteps();

	defineExpose<BcStepperModalExpose>({ open, close, reset, goToStep: goToStepByKey });
</script>

<template>
	<bc-modal
		ref="modalRef"
		class="bc-stepper-modal"
		:variant="EModalVariant.RIGHT_SLIDE"
		:confirm-close="confirmClose"
		:confirm-title="confirmTitle"
		:confirm-subtitle="confirmSubtitle"
		:confirm-close-text="confirmCloseText"
		:confirm-cancel-text="confirmCancelText"
		@close:trigger="emit('close')"
	>
		<template #head>
			<slot name="head" :current-step="currentStep" :step-index="stepIndex">
				<h3>{{ title }}</h3>

				<div class="bc-stepper-modal__nav flex-y-center">
					<template v-for="(s, i) in steps" :key="s.key">
						<button
							type="button"
							class="bc-stepper-modal__step flex-y-center gap-8"
							:class="{ 'is-active': stepIndex === i, 'is-done': stepIndex > i }"
							:disabled="stepIndex !== i && !isStepReachable(i)"
							@click="goToStep(i)"
						>
							<span class="bc-stepper-modal__dot">
								<check-icon v-if="stepIndex > i" class="bc-stepper-modal__check" />
								<template v-else>{{ i + 1 }}</template>
							</span>
							<span class="bc-stepper-modal__label font-0d875">{{ s.title }}</span>
						</button>

						<span
							v-if="i < steps.length - 1"
							class="bc-stepper-modal__line"
							:class="{ 'is-filled': stepIndex > i }"
						/>
					</template>
				</div>
			</slot>
		</template>

		<div class="bc-stepper-modal__body">
			<div v-if="loading" class="bc-stepper-modal__loading flex-center">
				<span class="bc-stepper-modal__spinner" />
			</div>

			<template v-else>
				<div v-for="(s, i) in steps" v-show="stepIndex === i" :key="s.key">
					<slot :name="s.key" :model="modelValue" :update="updateModel" />
				</div>
			</template>
		</div>

		<template #footer>
			<slot
				name="footer"
				:next="next"
				:back="back"
				:submit="submit"
				:is-first="isFirst"
				:is-last="isLast"
				:pending="pending"
				:submit-pending="submitPending"
				:current-step="currentStep"
			>
				<div class="bc-stepper-modal__footer flex justify-between">
					<bc-btn
						v-if="!isFirst"
						class="btn-ghost btn-md"
						:is-not-allowed="submitPending"
						@click="back"
					>
						{{ backText ?? t('bc.stepperModal.back') }}
					</bc-btn>
		
					<span v-else />

					<bc-btn
						v-if="!isLast"
						class="btn-primary btn-md"
						:loading="pending"
						loading-mode="inline"
						@click="next"
					>
						{{ nextText ?? t('bc.stepperModal.next') }}
					</bc-btn>
					
					<bc-btn
						v-else
						class="btn-primary btn-md"
						:loading="pending || submitPending"
						loading-mode="inline"
						@click="submit"
					>
						{{ submitText ?? t('bc.stepperModal.submit') }}
					</bc-btn>
				</div>
			</slot>
		</template>
	</bc-modal>
</template>

<style scoped>
	.bc-stepper-modal__nav {
		margin-top: 14px;
	}

	.bc-stepper-modal__step {
		border: none;
		background: transparent;
		padding: 4px 4px 4px 0;
		margin: 0;
		font: inherit;
		color: #9CA3AF;
		cursor: pointer;
		border-radius: 8px;
		transition: color .15s ease;
	}

	.bc-stepper-modal__step:disabled {
		cursor: not-allowed;
	}

	.bc-stepper-modal__step:not(:disabled):hover {
		color: #6B7280;
	}

	.bc-stepper-modal__step:not(:disabled):not(.is-active):not(.is-done):hover .bc-stepper-modal__dot {
		background: #E5E7EB;
	}

	.bc-stepper-modal__dot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #F3F4F6;
		font-size: 0.75rem;
		font-weight: 600;
		transition: background-color .15s ease, color .15s ease;
	}

	.bc-stepper-modal__check {
		width: 13px;
		height: 13px;
	}

	.bc-stepper-modal__line {
		flex: 1 1 20px;
		height: 2px;
		min-width: 16px;
		background: #F3F4F6;
		margin: 0 4px;
		transition: background-color .2s ease;
	}

	.bc-stepper-modal__line.is-filled {
		background: var(--color-primary-600, var(--color-primary-600));
	}

	.bc-stepper-modal__step.is-active {
		color: #111827;
		font-weight: 600;
	}

	.bc-stepper-modal__step.is-active .bc-stepper-modal__dot {
		background: var(--color-primary-600, var(--color-primary-600));
		color: #fff;
	}

	.bc-stepper-modal__step.is-done {
		color: #6B7280;
	}

	.bc-stepper-modal__step.is-done .bc-stepper-modal__dot {
		background: var(--color-primary-600, var(--color-primary-600));
		color: #fff;
	}

	.bc-stepper-modal__step.is-done:not(:disabled):hover .bc-stepper-modal__dot {
		opacity: .85;
	}

	.bc-stepper-modal__body {
		position: relative;
		min-height: 120px;
	}

	.bc-stepper-modal__loading {
		min-height: 200px;
	}

	.bc-stepper-modal__spinner {
		display: inline-block;
		width: 28px;
		height: 28px;
		border: 3px solid #e2e8f0;
		border-top-color: var(--color-primary-600, var(--color-primary-600));
		border-radius: 50%;
		animation: bc-stepper-spin 0.6s linear infinite;
	}

	@keyframes bc-stepper-spin {
		to { transform: rotate(360deg); }
	}

	.bc-stepper-modal__footer {
		width: 100%;
	}
</style>

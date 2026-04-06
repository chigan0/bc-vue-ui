<script setup lang="ts">
	import { useAttrs } from 'vue';

	type SkeletonGroupProps = {
		component: Object,
		count: number,
		componentProps?: Object,
		isLoading?: boolean,
		tag?: string
	}

	const props = withDefaults(defineProps<SkeletonGroupProps>(), {
		isLoading: true,
		tag: "div"
	})

	const attrs = useAttrs();
</script>

<template>
	<component :is="props.tag" v-bind="attrs" v-for=" n in count" :key="'loader-' + n">
		<component :is="component" v-bind="componentProps"></component>
	</component>

	<!-- <component :is="props.tag" v-bind="attrs" v-for=" n in count" :key="'loader-' + n">
		<component :is="component" v-bind="componentProps"></component>
	</component> -->
</template>

<template>
	<scroll-view class="base-scroll-view" :class="customClass" :style="[customStyle, { height: height }]"
		:scroll-y="scrollY" :scroll-x="scrollX" :refresher-enabled="refresherEnabled"
		:refresher-threshold="refresherThreshold" :refresher-default-style="refresherDefaultStyle"
		:refresher-background="refresherBackground" :refresher-triggered="actualRefreshing" :scroll-top="scrollTop"
		:scroll-left="scrollLeft" :lower-threshold="lowerThreshold" :upper-threshold="upperThreshold"
		:show-scrollbar="showScrollbar" :enable-back-to-top="enableBackToTop" @refresherpulling="handleRefresherPulling"
		@refresherrefresh="handleRefresherRefresh" @refresherrestore="handleRefresherRestore"
		@refresherabort="handleRefresherAbort" @scrolltolower="handleScrollToLower" @scrolltoupper="handleScrollToUpper"
		@scroll="handleScroll">
		<slot></slot>

		<myloadmore :status="loadStatus" v-if="showLoad && !(hideNomore && loadStatus === 'nomore')"></myloadmore>
		<view class="h-12px"></view>
	</scroll-view>
</template>

<script setup>
	import {
		ref,
		computed,
		watch
	} from 'vue'

	// Props 定义
	const props = defineProps({
		height: {
			type: String,
			default: '100%'
		},
		scrollY: {
			type: Boolean,
			default: true
		},
		scrollX: {
			type: Boolean,
			default: false
		},
		refresherEnabled: {
			type: Boolean,
			default: true
		},
		refresherThreshold: {
			type: Number,
			default: 100
		},
		refresherDefaultStyle: {
			type: String,
			default: 'black'
		},
		refresherBackground: {
			type: String,
			default: '#fffaf6'
		},
		refresherTriggered: {
			type: Boolean,
			default: false
		},
		scrollTop: {
			type: Number,
			default: 0
		},
		scrollLeft: {
			type: Number,
			default: 0
		},
		lowerThreshold: {
			type: Number,
			default: 100
		},
		upperThreshold: {
			type: Number,
			default: 0
		},
		showScrollbar: {
			type: Boolean,
			default: false
		},
		enableBackToTop: {
			type: Boolean,
			default: false
		},
		customClass: {
			type: String,
			default: ''
		},
		customStyle: {
			type: Object,
			default: () => ({})
		},
		loadStatus: {
			type: String,
			default: 'loadmore'
		},
		showLoad: {
			type: Boolean,
			default: true
		},
		hideNomore: {
			type: Boolean,
			default: false
		}
	})

	// 事件抛出
	const emit = defineEmits([
		'refresher-pulling',
		'refresher-refresh',
		'refresher-restore',
		'refresher-abort',
		'scroll-to-lower',
		'scroll-to-upper',
		'scroll',
		'load-more'
	])

	// 内部刷新状态
	const internalRefreshing = ref(false)

	// 统一刷新状态
	const actualRefreshing = computed(() => {
		return props.refresherTriggered || internalRefreshing.value
	})

	// 监听外部刷新状态
	watch(
		() => props.refresherTriggered,
		(newVal) => {
			if (!newVal) internalRefreshing.value = false
		}
	)

	// 事件处理
	const handleRefresherPulling = (e) => emit('refresher-pulling', e)
	const handleRefresherRestore = (e) => emit('refresher-restore', e)
	const handleRefresherAbort = (e) => emit('refresher-abort', e)
	const handleScrollToUpper = (e) => emit('scroll-to-upper', e)

	const handleRefresherRefresh = (e) => {
		if (!props.refresherTriggered) internalRefreshing.value = true
		emit('refresher-refresh', e)
	}

	const handleScrollToLower = () => {
		emit('scroll-to-lower')
		if (props.loadStatus === 'loadmore') emit('load-more')
	}

	// 滚动事件
	const handleScroll = (e) => emit('scroll', e)

	// 暴露方法
	defineExpose({
		endRefresh: () => {
			internalRefreshing.value = false
		},
		resetLoadMore: () => {}
	})
</script>

<style scoped>
	.base-scroll-view {
		width: 100%;
	}
</style>
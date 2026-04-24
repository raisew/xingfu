<template>
	<view>
		<uv-load-more :status="status" :loading-icon="loadmoreData.iconType"
			:loading-text="loadmoreData.loadText.loadingText" :loadmore-text="loadmoreData.loadText.loadmoreText"
			:nomore-text="loadmoreData.loadText.nomoreText" isDot :line="lineStatus" @loadmore="$.emit('loadMore')"
			color="#ddd" lineColor="#efefef" :custom-style="{'font-size':'12px!important'}" />
	</view>
</template>

<script setup>
	import {
		reactive,
		watch,
		ref
	} from "vue";
	const props = defineProps({
		status: String,
	})
	const emits = defineEmits(['loadMore'])
	const loadmoreData = reactive({
		iconType: 'spinner',
		loadText: {
			loadingText: '努力加载中...',
			loadmoreText: '上拉加载更多',
			nomoreText: ''
		}
	})
	const lineStatus = ref(false);
	if (props.status == 'nomore') {
		lineStatus.value = true;
	} else {
		lineStatus.value = false;
	}
	watch(() => props.status, (newVal) => {
		console.log(newVal);
		if (newVal == 'nomore') {
			lineStatus.value = true;
		} else {
			lineStatus.value = false;
		}
	})
</script>

<style scoped>
	:deep(.uv-loadmore__content__dot-text) {
		font-size: 12px !important;
	}
</style>
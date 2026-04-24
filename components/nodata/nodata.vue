<template>
	<view class="flex flex-column flex-justify-center flex-align-center w-100 h-100">
		<slot name="img">
			<uv-image :src="img" height="320rpx" width="auto" mode="heightFix" bg-color="transparent"></uv-image>
		</slot>
		<slot name="msg">
			<text class="msg">{{ msg || '暂无数据' }}</text>
		</slot>
	</view>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
		watch,
		computed,
		nextTick
	} from 'vue';
	import nodata from "./nodata.png";
	const {
		proxy
	} = getCurrentInstance();
	const props = defineProps({
		msg: {
			type: String,
			default: '',
		},
		img: {
			type: String,
			default: nodata
		},
		type: {
			type: [String, Number],
		}
	})
</script>

<style lang="scss">
	.msg {
		margin-top: 30rpx;
		color: rgba(125, 125, 125, 0.5);
	}
</style>
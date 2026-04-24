<template>
	<!-- 通用分享弹窗：仅UI + 事件抛出 -->
	<uv-popup ref="shareRef" mode="bottom" round="30rpx" :closeable="false" @change="handleChange">
		<view class="flex pdt-20 pdl-30 pdr-30">
			<!-- 微信好友 -->
			<view class="flex-1 flex flex-column flex-align-center pdt-30 pdb-30 pdl-10 pdr-10 position-relative"
				@click="handleWechat">
				<uv-icon :name="Pub.getThemeImg('icon/wechat.png')" size="52rpx"></uv-icon>
				<text class="c-text-3 mgt-20">微信好友</text>
				<button open-type="share" class="position-absolute w-100 h-100 top-0 left-0 hidden"></button>
			</view>

			<!-- 朋友圈 -->
			<view class="flex-1 flex flex-column flex-align-center pdt-30 pdb-30 pdl-10 pdr-10" @click="handleMoment">
				<uv-icon :name="Pub.getThemeImg('icon/friend_circle.png')" size="52rpx"></uv-icon>
				<text class="c-text-3 mgt-20">朋友圈</text>
			</view>

			<!-- 保存图片 -->
			<view class="flex-1 flex flex-column flex-align-center pdt-30 pdb-30 pdl-10 pdr-10" @click="handleSave">
				<uv-icon :name="Pub.getThemeImg('icon/save.png')" size="52rpx"></uv-icon>
				<text class="c-text-3 mgt-20">保存</text>
			</view>
		</view>

		<view class="h-6px bgc-base"></view>
		<view class="h-90px flex flex-align-center flex-justify-center" @click="handleClose">
			<text class="font-34">取消</text>
		</view>
	</uv-popup>
</template>

<script setup>
	import {
		ref,
		watch,
		getCurrentInstance
	} from 'vue'
	const {
		proxy
	} = getCurrentInstance();

	// 父组件传入：控制弹窗显示隐藏
	const props = defineProps(['status']);

	// 向父组件抛出事件
	const emit = defineEmits(['on-wechat', 'on-moment', 'on-save', 'on-close']);

	const shareRef = ref(null);

	watch(() => props.status, (newVal) => {
		if (newVal == 'show') {
			shareRef.value?.open();
			// 当弹窗打开时，请求生成长图
		} else {
			shareRef.value?.close();
		}
	}, {
		deep: true
	})

	// 弹窗状态变化
	const handleChange = (e) => {
		if (!e.show) emit('on-close');
	};

	// 点击微信好友
	const handleWechat = () => emit('on-wechat');
	// 点击朋友圈
	const handleMoment = () => emit('on-moment');
	// 点击保存图片
	const handleSave = () => emit('on-save');
	// 关闭弹窗
	const handleClose = () => {
		emit('on-close');
	};
</script>

<style scoped>
	/* 原有样式保留 */
</style>
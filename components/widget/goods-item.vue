<template>
	<view class="w-100 pd-12">
		<view class="w-100 bgc-primary border-radius-20 overflow-hidden">
			<view class="w-100 h-332px">
				<uv-image :src="Pub.getImgUrl(data.main_pic)" width="100%" height="100%" mode="scaleToFill"></uv-image>
			</view>
			<view class="pd-10">
				<text class="text-overflow-1">
					{{data.name}}
				</text>
			</view>
			<view class="flex flex-between pdl-10">
				<text class="font-32 c-price pdr-10">￥{{data.line_price}}</text>
				<view @tap.stop="$emit('toAddCart', data)">
					<uv-image :src="Pub.getThemeImg('icon/icon_add.png')" width="64rpx" height="56rpx"></uv-image>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	const props = defineProps(['data']);
	const emit = defineEmits(['toAddCart'])
</script>

<style lang="scss" scoped>
</style>
<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar title="关于我们"></mynavbar>
			<view class="flex-1">
				<view class="html-content pd-24">
					<uv-parse :content="data"></uv-parse>
				</view>
			</view>
		</view>
	</mypage>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
	} from 'vue'

	import {
		onLoad,
		onShow,
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const data = ref('关于我们');

	onLoad(() => {

	})
	onShow(() => {

	})
</script>

<style lang="scss" scoped>

</style>
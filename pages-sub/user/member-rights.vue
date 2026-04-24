<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar title="会员权益"></mynavbar>
			<view class="flex-1">
				<uv-image :src="Pub.getImgUrl(data.url)" width="100%" mode="widthFix"></uv-image>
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

	const data = ref({})
	const getData = async () => {
		const res = await proxy.$api.vip();
		if (res.code == 1) {
			data.value = res.data;
		}
	}

	onLoad(() => {

	})
	onShow(() => {
		getData();
	})
</script>

<style lang="scss" scoped>

</style>
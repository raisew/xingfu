<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar title="关于我们"></mynavbar>
			<view class="flex-1">
				<view class="html-content pd-24">
					<uv-parse :content="data.content"></uv-parse>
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

	const data = ref({});
	const getData = async () => {
		const res = await proxy.$api.aboutUs();
		if (res.code == 1) {
			const resData = res.data;
			if (typeof Array.isArray(resData) && resData.length > 0) {
				data.value = resData[0];
			} else {
				data.value = resData;
			}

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
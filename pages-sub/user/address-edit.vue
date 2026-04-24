<template>
	<mypage>
		<mynavbar title="编辑"></mynavbar>
		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button class="btn-primary bgc-com-btn round">
					<text class="font-34 pdl-10">确认编辑</text>
				</button>
			</view>
		</myfooter>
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

	onLoad(() => {

	})
	onShow(() => {

	})
</script>

<style lang="scss" scoped>

</style>
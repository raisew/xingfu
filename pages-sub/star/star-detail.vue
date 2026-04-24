<template>
	<mypage>
		<mynavbar title="详情"></mynavbar>
		<view class="safe-area-inset-bottom pd-24">
			<view class="w-100 mgb-20 bgc-primary border-radius-16 pd-24">
				<view class="flex flex-align-center">
					<uv-image :src="Pub.getImgUrl(data.logo_pic)" width="70rpx" height="70rpx"
						radius="70rpx"></uv-image>
					<view class="flex-auto flex flex-column pdl-16">
						<text class="font-28 font-middle">{{data.name}}</text>
						<text class="c-text-4">{{data.update_time_text}}</text>
					</view>
				</view>
				<view class="mgt-20">
					<text class="font-28">
						{{Pub.html2text(data.content)}}</text>
				</view>
				<view class="mgt-20">
					<uv-album :urls="getAlbum(data.content_pic)" multipleSize="206rpx" space="18rpx"></uv-album>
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

	const props = defineProps(['id'])
	const data = ref({})
	const getData = async () => {
		let params = {
			library_id: props.id
		}
		const res = await proxy.$api.libraryDetail(params);
		if (res.code == 1) {
			data.value = res.data;
		}
	}
	const getAlbum = (data) => {
		const dataList = data.split(',');
		return dataList.map((item) => proxy.Pub.getImgUrl(item));
	}

	onLoad(() => {

	})
	onShow(() => {
		getData();
	})
</script>

<style lang="scss" scoped>

</style>
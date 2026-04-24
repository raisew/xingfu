<template>
	<mypage>
		<mynavbar title="我的收藏"></mynavbar>
		<view class="pdt-24 pdb-24">
			<uv-swipe-action>
				<uv-swipe-action-item :options="options" class="mgb-20 bgc-base" v-for="item in dataList" :key="item.id"
					@click="(e)=>cancelCollect(e, item.id)">
					<view class="pdl-24 pdr-24">
						<view class="bgc-primary border-radius-16 pd-30 flex"
							@tap.stop="Pub.toPage('/pages-sub/goods/goods-detail', {id: item.id})">
							<uv-image :src="Pub.getImgUrl(item.main_pic)" width="160rpx" height="160rpx"
								radius="10"></uv-image>
							<view class="flex-1 pdl-18 h-160px flex flex-column flex-between">
								<text class="font-32 font-middle text-overflow-2">{{item.name}}</text>
								<text class="font-32 c-price">￥{{item.line_price}}</text>
							</view>
						</view>
					</view>
				</uv-swipe-action-item>

			</uv-swipe-action>
			<view class="h-600px" v-if="loaded && dataList.length == 0">
				<nodata></nodata>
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

	const options = ref([{
		text: '取消收藏',
		style: {
			backgroundColor: '#ff0000'
		}
	}])

	const dataList = ref([])
	const loaded = ref(false)
	const getData = async () => {
		const res = await proxy.$api.loveGoodsList();
		if (res.code == 1) {
			dataList.value = res.data;
		}
		loaded.value = true;
	}

	const cancelCollect = (e, id) => {
		proxy.Pub.confirm('您确定要取消收藏该商品？').then(async () => {
			let params = {
				goods_id: id
			}
			const res = await proxy.$api.delLoveGoods(params);
			if (res.code == 1) {
				proxy.Pub.msg('已取消收藏');
				getData();
			}
		})
	}

	onLoad(() => {

	})
	onShow(() => {
		getData();
	})
</script>

<style lang="scss" scoped>
	:deep(.uv-swipe-action-item__content) {
		background-color: #FFFAF6 !important; // 你想要的颜色
	}
</style>
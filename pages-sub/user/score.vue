<template>
	<mypage>
		<mynavbar title="星积分" immersive isOpacity :scrollTop="scrollTop">
		</mynavbar>
		<view class="position-relative safe-area-inset-bottom">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<uv-image :src="Pub.getThemeImg('image/bg_wallet.png')" width="100%" height="442rpx"></uv-image>
			</view>
			<view class="position-relative z-index-5">
				<view class="status-bar"></view>
				<view class="h-160px"></view>
				<view class="pd-24 flex flex-column flex-align-center">
					<view class="w-100 bgc-primary h-200px flex pdt-40" style="border-radius: 16rpx 16rpx 0 0;">

						<view class="flex-1 flex flex-column flex-align-center pdl-10 pdr-10">
							<text class="font-32 c-text-3">当前积分</text>
							<text class="font-40 c-price font-middle pdt-20">{{pageData.now_score}}</text>
						</view>
						<view class="flex-1 flex flex-column flex-align-center pdl-10 pdr-10">
							<text class="font-32 c-text-3">历史积分</text>
							<text class="font-40 font-middle pdt-20">{{pageData.all_score}}</text>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 mgt-24">
					<text class="font-36 font-middle">积分记录</text>
				</view>

				<view class="pdl-24 pdr-24 pdt-24">
					<view class="pd-32 bgc-primary border-radius-16 mgb-16" v-for="item in pageData.list"
						:key="item.id">
						<view class="flex flex-between">
							<text class="flex-1 pdr-12 font-32 c-primary font-middle">{{item.memo}}</text>
							<text class="font-32 c-primary font-middle">{{item.type == 0?'+':''}}{{item.score}}</text>
						</view>
						<view class="pdt-18">
							<text class="c-text-3">{{Pub.toDateTime(item.createtime)}}</text>
						</view>
					</view>
					<nodata v-if="pageData.loaded && pageData.list.length == 0"></nodata>
					<myloadmore :status="pageData.loadStatus" v-if="pageData.list.length != 0"></myloadmore>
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
		onReachBottom,
		onPageScroll
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const scrollTop = ref(0);
	const statusType = ref('white');
	// 处理透明度变化
	const onOpacityChange = (event) => {
		// console.log('透明度变化:', event);
		if (scrollTop.value > 100) {
			if (statusType.value == 'black') {
				return;
			}
			statusType.value = 'black';
			uni.setNavigationBarColor({
				frontColor: '#000000', // 文字颜色：仅支持 '#ffffff' 白色 或 '#000000' 黑色
				backgroundColor: '#ffffff', // 背景色：任意十六进制颜色

			})
		} else {
			if (statusType.value == 'white') {
				return;
			}
			statusType.value = 'white';
			uni.setNavigationBarColor({
				frontColor: '#ffffff', // 文字颜色：仅支持 '#ffffff' 白色 或 '#000000' 黑色
				backgroundColor: '#000', // 背景色：任意十六进制颜色
			})
		}
	};


	const pageData = reactive({
		params: {
			page: 1,
			limit: 10,
		},
		loadStatus: 'loadmore',
		nomore: false,
		list: [],
		loaded: false,
		now_score: '-',
		all_score: '-',
	})
	const getData = async (isMore, callback) => {
		pageData.loadStatus = 'loading';
		const res = await proxy.$api.scoreLog(proxy.Pub.formatParams(pageData.params));
		if (res.code == 1) {
			const resData = res.data;
			const listData = resData.list;
			pageData.now_score = resData.now_score;
			pageData.all_score = resData.all_score;
			if (isMore) {
				pageData.list = [...pageData.list, ...listData.data];
			} else {
				pageData.list = listData.data;
			}
			pageData.loadStatus = Number(listData.current_page) >= Number(listData.last_page) ?
				'nomore' :
				'loadmore';
		}
		pageData.loaded = true;
	}
	const reloadData = () => {
		pageData.params.page = 1;
		getData();
	}
	const loadMore = () => {
		if (pageData.loadStatus == 'loadmore') {
			++pageData.params.page;
			getData(true);
		}
	}


	onReachBottom(() => {
		proxy.Pub.debounce(() => {
			loadMore();
		})
	})


	// 监听页面滚动
	onPageScroll((e) => {
		scrollTop.value = e.scrollTop;
		onOpacityChange();
		// console.log('页面滚动位置：', scrollTop.value);
	});

	onLoad(() => {
		getData();
	})
	onShow(() => {})
</script>

<style lang="scss" scoped>

</style>
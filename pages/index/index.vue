<template>
	<mypage>

		<gradient-navbar ref="navbar" :thresholdHeight="swiperHeight" :opacityThreshold="0.5" :scrollTop="scrollTop"
			@opacityChange="onOpacityChange">
			<view class="flex flex-align-center pdl-28 h-100">
				<view class="inline-flex flex-align-center h-60px border-radius-60"
					style="background-color: rgba(0,0,0,0.2); border: 1px solid transparent;"
					v-show="statusType == 'white'">
					<view class="pdl-20 pdr-20" @tap="Pub.toRootPage('/pages/category/category')">
						<uv-icon size="36rpx" :name="Pub.getThemeImg('icon/icon_search.png')"></uv-icon>
					</view>
					<view class="h-30px bgc-white" style="width: 1px; opacity: 0.8;"></view>
					<view class="pdl-20 pdr-20" @tap="Pub.toRootPage('/pages/cart/cart')">
						<uv-icon size="36rpx" :name="Pub.getThemeImg('icon/icon_mall_bag.png')"></uv-icon>
					</view>
				</view>
				<view class="inline-flex flex-align-center h-60px border-radius-60"
					style="background-color: rgba(255,255,255,0.9); border: 1px solid #dcdbdb"
					v-show="statusType == 'black'">
					<view class=" pdl-20 pdr-20">
						<uv-icon size="36rpx" :name="Pub.getThemeImg('icon/icon_search_black.png')"></uv-icon>
					</view>
					<view class="h-30px bgc-black" style="width: 1px;"></view>
					<view class="pdl-20 pdr-20">
						<uv-icon size="36rpx" :name="Pub.getThemeImg('icon/icon_mall_bag_black.png')"></uv-icon>
					</view>
				</view>
			</view>
		</gradient-navbar>
		<view>
			<view class="banner position-relative">
				<swiper class="banner-swiper" :style="{height: swiperHeight + 'px'}" circular :current="bannerIndex"
					@change="e=>bannerIndex = e.detail.current">
					<swiper-item v-for="item in bannerList" :key="item.id">
						<view class="w-100 h-100 position-relative">
							<uv-image width="100%" height="100%" :src="item.url"></uv-image>
							<view class="banner-btn"
								@tap="item.goods_id && Pub.toPage('/pages-sub/goods/goods-detail', {id: item.goods_id})">
								<view
									class="w-280px h-72px border-radius-72 bd-white bgc-white-light backdrop-blur flex flex-align-center flex-justify-center">
									<text class="font-36 c-white">点击选购</text>

								</view>
								<view class="mgt-20">
									<uv-icon :name="Pub.getThemeImg('icon/icon_arrow_down.png')" size="70rpx"></uv-icon>
								</view>
							</view>
						</view>
					</swiper-item>

				</swiper>
				<view class="pdb-30 position-absolute bottom-0 flex flex-justify-center flex-align-center"
					style="left:50%; transform: translateX(-50%);">
					<text class="pd-20 c-white font-28 font-bold" @click="changeSwiper(1)">⟨</text><text
						class="c-white font-24">{{ bannerIndex + 1 }} /
						{{ bannerList.length }}</text><text class="pd-20 c-white font-28 font-bold"
						@click="changeSwiper(2)">⟩</text>
				</view>
			</view>
			<view class="pdb-12" v-if="goodsData.list.length > 0">
				<view class="flex flex-between flex-align-end pd-32 pdb-0">
					<view>
						<uv-image :src="Pub.getThemeImg('image/new_arrivals.png')" height="100rpx"
							mode="heightFix"></uv-image>
					</view>
					<view class="inline-flex flex-column flex-end pdb-8"
						@tap="Pub.toRootPage('/pages/category/category')">
						<text class="font-28 c-primary">查看全部</text>
						<view class="w-100 h-4px bgc-c-primary mgt-10"></view>
					</view>
				</view>
				<view class="flex flex-wrap pd-18">
					<view class="w-50" v-for="item in goodsData.list" :key="item.id">
						<goods-item :data="item" @toAddCart="toAddCart"
							@tap="Pub.toPage('/pages-sub/goods/goods-detail', {id: item.id})"></goods-item>
					</view>
				</view>
				<myloadmore :status="goodsData.loadStatus"></myloadmore>
			</view>
		</view>
		<view class="w-80px h-80px position-fixed z-index-102"
			style="top: 50%; right: 0; transform: translateY(-50%);background-color: #f8f8f5; border: 5rpx solid #fff; border-right: 0; border-radius: 80rpx 0 0 80rpx;"
			@tap="serviceStatus = true">
			<uv-icon :name="Pub.getThemeImg('icon/home_service.png')" size="70rpx"></uv-icon>
			<!-- <button open-type="contact" class="w-100 h-100 position-absolute top-0 left-0 hidden">

			</button> -->
		</view>
		<uv-back-top :scrollTop="scrollTop" :icon="Pub.getThemeImg('icon/to_top.png')" text=""
			:iconStyle="{'width': '112rpx', 'height': '112rpx'}" top="300rpx" :bottom="Pub.platform() == 'h5'?90:126"
			:customStyle="{
				'background':'transparent'
			}"></uv-back-top>
		<dialog-add-cart :status="cartStatus" :data="cartData" @close="cartStatus = false"></dialog-add-cart>
		<dialog-service :status="serviceStatus" @on-close="serviceStatus = false"></dialog-service>
		<com-tabbar :index="0" title="首页"></com-tabbar>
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
		onPageScroll,
		onReachBottom
	} from '@dcloudio/uni-app'
	import goodsItem from '@/components/widget/goods-item.vue'
	import dialogAddCart from '@/components/widget/dialog-add-cart.vue'
	import dialogService from '@/components/widget/dialog-service.vue'

	import {
		useWxShare
	} from '@/hooks/useWxShare.js'
	useWxShare(() => ({}))
	const {
		proxy
	} = getCurrentInstance();

	const scrollTop = ref(0);
	const swiperHeight = ref(0);

	// 计算轮播图高度
	const calculateSwiperHeight = () => {
		try {
			const systemInfo = uni.getWindowInfo();
			const windowHeight = systemInfo.screenHeight;
			const tabbarHeight = uni.upx2px(132);
			const safeAreaBottom = systemInfo.safeAreaInsets?.bottom || 0;
			console.log(windowHeight);
			console.log(tabbarHeight);
			swiperHeight.value = windowHeight - tabbarHeight - safeAreaBottom;
			// console.log('轮播图高度:', swiperHeight.value, '安全区域底部:', safeAreaBottom);
		} catch (error) {
			// console.error('计算轮播图高度失败:', error);
		}
	};

	// 搜索功能
	const search = () => {
		uni.showToast({
			title: '搜索功能',
			icon: 'none'
		});
	};
	// 页面跳转
	const navigateTo = (url) => {
		uni.navigateTo({
			url
		});
	};
	const statusType = ref('white');
	// 处理透明度变化
	const onOpacityChange = (event) => {
		// console.log('透明度变化:', event);
		if (event.scrollTop > 100) {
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
	const changeSwiper = (type) => {
		if (type == 1) {
			if (bannerIndex.value == 0) {
				bannerIndex.value = bannerList.value.length - 1;
			} else {
				--bannerIndex.value;
			}
		} else {
			if (bannerIndex.value > bannerList.value.length - 2) {
				bannerIndex.value = 0;
			} else {
				++bannerIndex.value;
			}
		}
	}

	const bannerIndex = ref(0);
	const bannerList = ref([]);
	const getIndexBanner = async () => {
		const res = await proxy.$api.indexBanner();
		if (res.code == 1) {
			let data = res.data;
			if (data && data.length > 0) {
				data = data.map(item => ({
					...item,
					url: proxy.Pub.getImgUrl(item.url)
				}))
			}
			bannerList.value = data;
			console.log(bannerList.value);
		}
	}

	const goodsData = reactive({
		params: {
			page: 1,
			limit: 20,
		},
		loadStatus: 'loadmore',
		nomore: false,
		list: [],
	})
	const getGoodsList = async (isMore, callback) => {
		goodsData.loadStatus = 'loading';
		const res = await proxy.$api.suggestGoods(goodsData.params);
		if (res.code == 1) {
			const resData = res.data;
			if (isMore) {
				goodsData.list = [...goodsData.list, ...resData.data];
			} else {
				goodsData.list = resData.data;
			}
			goodsData.loadStatus = Number(resData.current_page) >= Number(resData.last_page) ?
				'nomore' :
				'loadmore';
		}
	}
	const cartStatus = ref('hide');
	const cartData = ref({});
	const toAddCart = (data) => {
		console.log(data);
		if (!proxy.Pub.hasLogin()) {
			return proxy.Pub.tipsToLogin();
		}
		cartData.value = data;
		cartStatus.value = 'show';
	}

	const reloadGoods = () => {
		goodsData.params.page = 1;
		goodsData.loadStatus = 'loadmore';
		getGoodsList();
	}

	const loadMore = () => {
		if (goodsData.loadStatus == 'loadmore') {
			++goodsData.params.page;
			getGoodsList(true);
		}
	}

	const serviceStatus = ref(false)

	// 监听页面滚动
	onPageScroll((e) => {
		scrollTop.value = e.scrollTop;
		// console.log('页面滚动位置：', scrollTop.value);
	});

	onReachBottom(() => {
		proxy.Pub.debounce(() => {
			loadMore();
		})
	})


	onLoad(() => {
		calculateSwiperHeight();
		getIndexBanner();
		getGoodsList();
		uni.$on('update_index', () => {
			getIndexBanner();
			reloadGoods();
		})

	});

	onShow(() => {

	})
</script>

<style lang="scss" scoped>
	.banner-swiper {
		height: 100vh;

		.swiper-item {
			display: block;
			width: 100%;
			height: 100%;
			position: relative;
		}
	}

	.banner-btn {
		position: absolute;
		top: 70%;
		left: 50%;
		transform: translate(-50%, -50%);
		display: inline-flex;
		flex-direction: column;
		align-items: center;
	}
</style>
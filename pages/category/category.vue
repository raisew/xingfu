<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<uv-sticky offset-top="0px" customNavHeight="0" bgColor="#fffaf6">
				<mynavbar :isBack="false" title="分类" :isFixed="false" header-class="bgc-base"></mynavbar>
				<view class="flex flex-align-center">
					<view class="pdl-32 pdr-20" @tap="openFilter">
						<uv-icon :name="Pub.getThemeImg('icon/icon_filter.png')" size="48rpx"></uv-icon>
					</view>
					<view class="pdr-22 flex-auto">
						<view class="w-100 h-72px bd-c-primary-light border-radius-72 overflow-hidden">
							<view class="h-100 flex-auto">
								<uv-search bgColor="transparent" :boxStyle="{'background': 'none','height': '70rpx'}"
									:actionStyle="{'background':'linear-gradient(to bottom, #7f5b42, #A3826B)', 'height': '52rpx','width':'120rpx','margin-right': '12rpx','border-radius': '52rpx','color': '#fff', 'line-height': '52rpx'}"
									searchIconColor="#A7866F" placeholder="搜索店内商品" v-model="searchWord"
									:showAction="true" @search="searchGoods" @custom="searchGoods">
								</uv-search>
							</view>
						</view>
					</view>
				</view>
				<view class="flex flex-align-center h-82px font-30 c-primary-light font-light">
					<view class="flex-1 flex flex-justify-center" @tap="sortBy('')">
						<text :class="{ 'c-primary font-middle': sortType === '' }">综合</text>
					</view>
					<view class="flex-1 flex flex-justify-center" @tap="sortBy('sales_volume')">
						<text :class="{ 'c-primary font-middle': sortType === 'sales_volume' }">销量</text>
					</view>
					<view class="flex-1 flex flex-justify-center" @tap="sortBy('is_new')">
						<text :class="{ 'c-primary font-middle': sortType === 'is_new' }">上新</text>
					</view>
					<view class="flex-1 flex flex-justify-center" @tap="togglePriceSort">
						<text :class="{ 'c-primary font-middle': sortType === 'price'}">价格</text>
						<uv-icon
							:name="sortNum==1?Pub.getThemeImg('icon/icon_sort_down.png'):Pub.getThemeImg('icon/icon_sort_up.png')"
							size="30rpx" v-if="sortType == 'price'"></uv-icon>
						<uv-icon :name="Pub.getThemeImg('icon/icon_sort.png')" size="30rpx" v-else></uv-icon>
					</view>
				</view>
			</uv-sticky>
			<!-- 使用 BaseScrollView 组件 -->
			<base-scroll-view ref="scrollViewRef" style="flex:1; height:0;" :scroll-top="scrollTopValue"
				:refresher-enabled="enableRefresher" :refresher-threshold="90" refresher-default-style="black"
				:refresher-triggered="goodsData.refreshing" :load-status="goodsData.loadStatus"
				:show-load="!(goodsData.loaded && goodsData.list.length === 0)" @refresher-refresh="onRefresh"
				@load-more="onLoadMore">
				<!-- 商品列表 -->
				<view class="flex flex-wrap pd-18">
					<view v-for="(item, index) in goodsData.list" :key="item.id" class="w-50">
						<goods-item :data="item" @toAddCart="toAddCart"
							@tap="Pub.toPage('/pages-sub/goods/goods-detail', {id: item.id})"></goods-item>
					</view>
				</view>

				<!-- 骨架屏加载中 -->
				<view v-if="goodsData.loadStatus == 'loading' && goodsData.list.length === 0"
					class="flex flex-wrap pd-18">
					<view v-for="i in 6" :key="i" class="w-50">
						<view class="skeleton-item">
							<view class="skeleton-image"></view>
							<view class="skeleton-title"></view>
							<view class="skeleton-price"></view>
						</view>
					</view>
				</view>

				<!-- 空数据提示 -->
				<view class="h-600px" v-if="goodsData.loaded && goodsData.list.length === 0">
					<nodata></nodata>
				</view>
			</base-scroll-view>
			<!-- 筛选弹窗 -->
			<uv-popup ref="filter" mode="bottom" round="30rpx" :closeable="false" @change="changeFilterStatus">
				<view class="w-100" v-if="filterStatus">
					<view class="h-96px flex flex-align-center flex-between bd-base-bottom">
						<uv-tabs :list="brandList" keyName="name" :current="brandIndex"
							:inactive-style="{'font-size': '30rpx', 'color': '#34302C'}"
							:active-style="{'font-size': '30rpx', 'color': '#1E1B18'}"
							:lineColor="`url(${Pub.getThemeImg('icon/tabs_line.png')}) 100% 100%`"
							@change="changeBrand"></uv-tabs>
						<view class="pdr-28 pdl-28" @tap="filter.close()">
							<uv-icon :name="Pub.getThemeImg('icon/icon_close.png')" size="44rpx"></uv-icon>
						</view>
					</view>
					<view class="pd-22 flex flex-wrap">
						<view class="pd-10" v-for="item in brandLabels" :key="item.id">
							<view
								class="inline-flex flex-align-center flex-justify-center h-72px pdl-10 pdr-10 bgc-label border-radius-10"
								style="min-width:156rpx;" :class="{ 'bd-c-primary': selectedBrandId === item.id }"
								@tap="selectBrand(item.id)">
								{{item.classify_title}}
							</view>
						</view>
					</view>
					<view class="mgt-30 mgb-30 flex pdl-12 pdr-12">
						<view class="w-50 pdl-10 pdr-10">
							<view class="btn-default bgc-btn-default round" @tap="resetFilter">
								<text>重置</text>
							</view>
						</view>
						<view class="w-50 pdl-10 pdr-10">
							<view class="btn-primary com-btn-bgc round" @tap="confirmFilter">
								<text>确定</text>
							</view>
						</view>
					</view>
				</view>
			</uv-popup>
			<dialog-add-cart :status="cartStatus" :data="cartData" @close="cartStatus = false"></dialog-add-cart>
			<com-tabbar :index="1" title="分类" id="tabbar"></com-tabbar>
		</view>
	</mypage>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		reactive,
		toRefs,
		nextTick
	} from 'vue'
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import goodsItem from '/components/widget/goods-item.vue'
	import dialogAddCart from '@/components/widget/dialog-add-cart.vue'


	const {
		proxy
	} = getCurrentInstance()



	// BaseScrollView 组件实例
	const scrollViewRef = ref(null)
	const enableRefresher = ref(true)
	const scrollTopValue = ref(0);

	// 筛选弹窗
	const filter = ref(null)
	const filterStatus = ref(false)

	const searchWord = ref('');

	// 商品列表数据
	const goodsData = reactive({
		params: {
			sort: '',
			sort_name: '',
			classify_id: '',
			goods_name: '',
			page: 1,
			limit: 20,
		},
		loadStatus: 'loadmore',
		loaded: false,
		refreshing: false,
		nomore: false,
		list: [],
	})

	// 排序类型
	const sortType = ref('') // comprehensive, sales_volume, new, price_asc, price_desc
	const sortNum = ref(1)
	// 筛选参数
	const brandIndex = ref(0)
	const selectedBrandId = ref(null)

	const brandList = ref([])
	const brandId = ref(0);

	const brandLabels = ref([])

	const getBrand = async () => {
		const res = await proxy.$api.brand();
		if (res.code == 1) {
			brandList.value = res.data;
			if (brandList.value.length > 0) {
				brandId.value = brandList.value[0].id;
				getGoodsClassify();
			}
		}
	}
	const changeBrand = (val) => {
		brandId.value = val.id;
		getGoodsClassify();
	}
	const getGoodsClassify = async () => {
		let params = {
			brand_id: brandId.value
		}
		const res = await proxy.$api.goodsClassify(params);
		if (res.code == 1) {
			brandLabels.value = res.data;
		}
	}

	const getGoodsList = async (isMore, callback) => {
		goodsData.loadStatus = 'loading';
		const requestParams = {}
		for (let key in goodsData.params) {
			const value = goodsData.params[key]
			// 跳过空字符串、null、undefined，但保留 0
			if (value !== '' && value !== null && value !== undefined) {
				requestParams[key] = value
			}
		}
		const res = await proxy.$api.goodsList(requestParams);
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
		goodsData.loaded = true;
	}
	const cartStatus = ref('hide');
	const cartData = ref({});
	const toAddCart = (data) => {
		if (!proxy.Pub.hasLogin()) {
			return proxy.Pub.tipsToLogin();
		}
		console.log(data);
		cartData.value = data;
		cartStatus.value = 'show';
	}

	const refreshData = async () => {
		goodsData.refreshing = true;
		goodsData.params.page = 1;
		goodsData.nomore = false;
		scrollViewRef.value?.resetLoadMore()
		await getGoodsList()
		goodsData.refreshing = false
	}

	const loadMore = () => {
		if (goodsData.loadStatus == 'loadmore') {
			++goodsData.params.page;
			console.log(goodsData.params);
			getGoodsList(true);
		}
	}

	const reloadData = async () => {
		enableRefresher.value = false;
		await refreshData();
		scrollTopValue.value = 1
		setTimeout(() => {
			scrollTopValue.value = 0
		}, 10)
		enableRefresher.value = true

	}


	// 下拉刷新
	const onRefresh = () => {
		refreshData();
	}

	// 上拉加载更多
	const onLoadMore = () => {
		loadMore();
	}

	// 搜索
	const searchGoods = () => {
		console.log(searchWord.value);
		goodsData.params.goods_name = searchWord.value;
		reloadData();
	}

	// 排序
	const sortBy = (type) => {
		if (sortType.value === type) return
		if (type == 'sales_volume' || type == 'price') {
			goodsData.params.sort = 1;
		}
		sortType.value = type;
		goodsData.params.sort_name = sortType.value;
		reloadData();
	}

	// 价格排序切换
	const togglePriceSort = () => {
		sortType.value = 'price';
		if (sortNum.value == 1) {
			sortNum.value = 0;
		} else {
			sortNum.value = 1;
		}
		goodsData.params.sort_name = sortType.value;
		goodsData.params.sort = sortNum.value;
		reloadData()
	}

	// 筛选弹窗
	const openFilter = () => {
		filter.value?.open()
	}

	const changeFilterStatus = (e) => {
		filterStatus.value = e.show
	}

	// 选择品牌标签
	const selectBrand = (id) => {
		selectedBrandId.value = id;
		goodsData.params.classify_id = id;
	}

	// 重置筛选
	const resetFilter = () => {
		selectedBrandId.value = null
		brandIndex.value = 0
		goodsData.params.classify_id = '';
	}

	// 确认筛选
	const confirmFilter = () => {
		filter.value?.close()
		reloadData();
	}

	onLoad(() => {
		getBrand();
		getGoodsList();
		uni.$on('update_goods', () => reloadData())
	})

	onShow(() => {})
</script>

<style lang="scss" scoped>
	.bd-c-primary {
		border: 1rpx solid #A3826B;
		color: #A3826B;
	}

	/* 骨架屏样式 */
	.skeleton-item {
		margin-bottom: 24rpx;
		padding: 0 18rpx;
	}

	.skeleton-image {
		width: 100%;
		height: 300rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 16rpx;
		animation: skeleton-loading 1.5s infinite;
	}

	.skeleton-title {
		width: 80%;
		height: 32rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 8rpx;
		margin-top: 20rpx;
		animation: skeleton-loading 1.5s infinite;
	}

	.skeleton-price {
		width: 40%;
		height: 36rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 8rpx;
		margin-top: 16rpx;
		animation: skeleton-loading 1.5s infinite;
	}

	@keyframes skeleton-loading {
		0% {
			background-position: 200% 0;
		}

		100% {
			background-position: -200% 0;
		}
	}

	/* 空状态 */
	.empty-goods {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 200rpx 0;
	}

	.empty-image {
		width: 300rpx;
		height: 300rpx;
	}

	.empty-text {
		font-size: 32rpx;
		color: #333;
		margin-top: 30rpx;
	}

	.empty-tip {
		font-size: 28rpx;
		color: #999;
		margin-top: 10rpx;
	}
</style>
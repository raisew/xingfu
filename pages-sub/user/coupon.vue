<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar :is-fixed="false" title="优惠券"></mynavbar>

			<!-- 订单状态标签切换 -->
			<uv-tabs ref="tabs" :current="menu.current" :list="tabList" :scrollable="false" :line-width="40"
				:active-style="{'color': '#7D5941'}" :inactive-style="{'color': '#655D57'}" lineColor="#7D5941"
				:customStyle="{'background-color': '#ffffff'}" @change="handleTabChange" class="order-tabs"></uv-tabs>

			<!-- 订单列表容器 -->
			<swiper :current="menu.swiperCurrent" @change="handleSwiperChange" class="flex-1">
				<swiper-item v-for="(tab, tabIndex) in pageData" :key="tabIndex" class="h-100">
					<base-scroll-view :ref="(el) => setScrollViewRef(el, tabIndex)"
						:refresher-enabled="tab.enableRefresher" :load-status="tab.loadStatus" :show-load="true"
						:hide-nomore="true" :refresher-triggered="tab.refreshing"
						@refresher-refresh="() => handleRefresh(tabIndex)" @load-more="() => handleLoadMore(tabIndex)">
						<view class="pdl-24 pdr-24 pdt-24">
							<!-- 订单列表 -->
							<view v-if="tab.list && tab.list.length > 0">
								<!-- <view class="h-160px border-radius-24 mgb-24 pd-24 flex flex-align-center bgc-gradient"
									style="padding-right: 0;">
									<view class="w-140px flex flex-align-center flex-justify-center">
										<text class="font-32 font-middle pdt-10 c-primary">￥</text>
										<text class="font-60 font-middle c-primary">0</text>
									</view>
									<view class="pdl-20 flex flex-column flex-around flex-1">

									</view>
									<view class="w-128px h-52px">
										<view class="btn-primary bgc-com-btn round"
											style="height: 100%;background: linear-gradient(89.61deg, #DADADA 4.06%, #A7866F 85.38%);"
											@tap="toUse({})">
											<text class="font-24 font-normal">不使用</text>
										</view>
									</view>
								</view> -->
								<view class="h-160px border-radius-24 mgb-24 pd-24 flex flex-align-center"
									:class="item.status==0?'bgc-gradient':'bgc-primary'"
									:style="{'padding-right': item.status ==0? 0 : '24rpx'}" v-for="item in tab.list">
									<view class="w-140px flex flex-align-center flex-justify-center">
										<text class="font-32 font-middle pdt-10"
											:class="item.status == 0?'c-primary': 'c-title-fade'">￥</text>
										<text class="font-60 font-middle"
											:class="item.status == 0?'c-primary': 'c-title-fade'">{{item.amount}}</text>
									</view>
									<view class="pdl-20 flex flex-column flex-around flex-1">
										<text class="font-32 font-middle"
											:class="item.status == 0?'c-primary': 'c-title-fade'">{{item.card_name}}</text>
										<text class="mgt-10"
											:class="item.status == 0?'c-text-3': 'c-desc-fade'">有效期至{{item.use_time_text}}</text>
									</view>
									<view class="w-128px h-52px" v-if="item.status == 0">
										<view class="btn-primary bgc-com-btn round" style="height: 100%;"
											@tap="toUse(item)">
											<text class="font-24 font-normal">去使用</text>
										</view>
									</view>
									<uv-image
										:src="item.status == 1?Pub.getThemeImg('icon/yishiyong.png'):Pub.getThemeImg('icon/yiguoqi.png')"
										width="90rpx" height="106rpx" v-else></uv-image>
								</view>

							</view>

							<!-- 空状态 -->
							<view v-else-if="tab.loaded && tab.list.length === 0">
								<nodata></nodata>
							</view>

							<!-- 加载中骨架屏 -->
							<!-- <view v-else-if="!tab.loaded && tab.list.length === 0" class="skeleton-list">
								<view v-for="i in 5" :key="i" class="skeleton-item">
									<view class="skeleton-image"></view>
									<view class="skeleton-title"></view>
									<view class="skeleton-price"></view>
								</view>
							</view> -->
						</view>
					</base-scroll-view>
				</swiper-item>
			</swiper>
		</view>
	</mypage>
</template>

<script setup>
	import {
		ref,
		reactive,
		getCurrentInstance,
		nextTick
	} from 'vue'
	import {
		onLoad,
		onShow,
		onReady
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance()

	const props = defineProps(['isChooseCoupon'])

	// 订单状态列表
	const menu = reactive({
		list: [{
				name: '未使用',
				status: 0
			},
			{
				name: '已使用',
				status: 1
			},
			{
				name: '已过期',
				status: 2
			}
		],
		current: 0,
		swiperCurrent: 0
	})

	const tabList = menu.list

	// 存储 scroll-view 实例
	const scrollViewRefs = ref({})

	// 设置 scroll-view 引用
	const setScrollViewRef = (el, index) => {
		if (el) {
			scrollViewRefs.value[index] = el
		}
	}

	// 页面数据 - 每个 tab 独立管理
	const pageData = ref([])

	// 初始化页面数据
	const initPageData = () => {
		pageData.value = menu.list.map((item, index) => ({
			id: index,
			name: item.name,
			status: item.status,
			params: {
				page: 1,
				limit: 10,
				card_status: item.status
			},
			list: [],
			loadStatus: 'loadmore',
			loaded: false,
			enableRefresher: true,
			refreshing: false,
			nomore: false,
			total: 0
		}))
	}

	initPageData()

	// 获取订单列表
	const getList = async (tabIndex, isLoadMore = false) => {
		const tab = pageData.value[tabIndex]
		if (!tab) return

		// 防止重复请求
		if (tab.loadStatus === 'loading') return

		// 如果是加载更多且没有更多数据，直接返回
		if (isLoadMore && tab.loadStatus === 'nomore') return

		tab.loadStatus = 'loading'

		// 构建请求参数
		const requestParams = {
			page: tab.params.page,
			limit: tab.params.limit,
			card_status: tab.status,
		}

		// 过滤空参数
		Object.keys(requestParams).forEach(key => {
			if (requestParams[key] === '' || requestParams[key] === null || requestParams[key] ===
				undefined) {
				delete requestParams[key]
			}
		})

		try {

			const res = await proxy.$api.card(requestParams)

			if (res.code === 1) {
				const resData = res.data
				const newList = resData.data || []

				if (isLoadMore) {
					tab.list = [...tab.list, ...newList]
				} else {
					tab.list = newList
				}

				// 更新加载更多状态
				const hasMore = resData.current_page < resData.last_page
				tab.loadStatus = hasMore ? 'loadmore' : 'nomore'
				tab.params.page = resData.current_page
				tab.total = resData.total || 0
			} else {
				tab.loadStatus = 'loadmore'
				uni.showToast({
					title: res.msg || '请求失败',
					icon: 'none'
				})
			}
		} catch (error) {
			tab.loadStatus = 'loadmore'
			uni.showToast({
				title: '网络错误',
				icon: 'none'
			})
		} finally {
			tab.loaded = true
			tab.refreshing = false
		}
	}


	// 下拉刷新
	const handleRefresh = async (tabIndex) => {
		console.log('下拉刷新:', tabIndex)
		const tab = pageData.value[tabIndex]
		if (!tab) return

		// 重置页码
		tab.params.page = 1
		tab.loadStatus = 'loadmore'

		// 重新加载数据
		await getList(tabIndex, false)
		// 结束刷新动画
		const scrollView = scrollViewRefs.value[tabIndex]
		if (scrollView) {
			scrollView.endRefresh()
			scrollView.resetLoadMore()
		}
	}

	// 上拉加载更多
	const handleLoadMore = async (tabIndex) => {
		console.log('加载更多:', tabIndex)
		const tab = pageData.value[tabIndex]
		if (!tab) return

		// 检查是否可以加载更多
		if (tab.loadStatus !== 'loadmore') {
			console.log('不能加载更多，当前状态:', tab.loadStatus)
			return
		}

		// 页码+1
		tab.params.page++

		// 加载更多数据
		await getList(tabIndex, true)
	}

	// 标签切换
	const handleTabChange = (e) => {
		menu.swiperCurrent = e.index
	}

	// swiper切换
	const handleSwiperChange = (e) => {
		menu.current = e.detail.current
		const tabIndex = e.detail.current
		const tab = pageData.value[tabIndex]

		// 如果该 tab 还没有加载数据，则加载
		if (tab && !tab.loaded && tab.list.length === 0) {
			getList(tabIndex, false)
		}
	}


	onLoad((options) => {
		// 如果有传入索引，跳转到对应 tab
		if (options && options.index !== undefined) {
			const index = parseInt(options.index)
			menu.current = index
			menu.swiperCurrent = index
		}
	})

	const toUse = (data) => {
		if (props.isChooseCoupon == 1) {
			uni.$emit('choose_coupon', data)
			proxy.Pub.toBack();
		} else {
			proxy.Pub.toRootPage('/pages/category/category')
		}
	}

	onReady(() => {
		// 页面渲染完成后，加载当前 tab 的数据
		nextTick(() => {
			const currentTab = menu.current
			getList(currentTab, false)
		})
	})

	onShow(() => {
		// 页面显示时，可选：刷新当前 tab 数据
		// const currentTab = menu.current
		// handleRefresh(currentTab)
	})
</script>

<style lang="scss" scoped>
	:deep(.uv-tabs__wrapper__nav__item) {
		padding: 0;
	}

	.empty-order {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 200rpx 0;
	}

	/* 骨架屏样式 */
	.skeleton-list {
		padding: 24rpx;
	}

	.skeleton-item {
		display: flex;
		margin-bottom: 30rpx;
		padding: 20rpx;
		background: #fff;
		border-radius: 16rpx;
	}

	.skeleton-image {
		width: 160rpx;
		height: 160rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 10rpx;
		animation: skeleton-loading 1.5s infinite;
	}

	.skeleton-title {
		flex: 1;
		height: 32rpx;
		margin-left: 20rpx;
		margin-bottom: 20rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 8rpx;
		animation: skeleton-loading 1.5s infinite;
	}

	.skeleton-price {
		width: 150rpx;
		height: 36rpx;
		margin-left: 20rpx;
		background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		border-radius: 8rpx;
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
</style>
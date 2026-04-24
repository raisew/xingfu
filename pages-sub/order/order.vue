<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar :is-fixed="false" title="我的订单"></mynavbar>

			<!-- 订单状态标签切换 -->
			<uv-tabs ref="tabs" :current="menu.current" :list="tabList" :scrollable="false" :line-width="30"
				:active-style="{'color': '#7D5941'}" :inactive-style="{'color': '#655D57'}" lineColor="#7D5941"
				:customStyle="{'background-color': '#ffffff'}" @click="handleTabChange" @change="handleTabChange"
				class="order-tabs"></uv-tabs>

			<!-- 订单列表容器 -->
			<swiper :current="menu.swiperCurrent" @change="handleSwiperChange" class="flex-1">
				<swiper-item v-for="(tab, tabIndex) in pageData" :key="tabIndex">
					<base-scroll-view :ref="(el) => setScrollViewRef(el, tabIndex)" height="100%"
						:refresher-enabled="tab.enableRefresher" :load-status="tab.loadStatus" :show-load="true"
						:hide-nomore="true && tab.list.length == 0" @refresher-refresh="() => handleRefresh(tabIndex)"
						@load-more="() => handleLoadMore(tabIndex)">
						<view class="pdl-24 pdr-24 pdt-24 safe-area-inset-bottom">
							<!-- 订单列表 -->
							<view v-if="tab.list && tab.list.length > 0">
								<view class="w-100 bgc-primary border-radius-16 mgb-24 pd-24" v-for="order in tab.list"
									:key="order.id">
									<view class="flex"
										@tap="Pub.toPage('/pages-sub/order/order-detail',{id: order.order_sn})">
										<view class="flex-1">
											<view v-if="order.goods.length == 1">
												<view class="w-100 flex pdt-12 pdb-12" v-for="item in order.goods"
													:key="item.id">
													<view class="w-160px">
														<uv-image :src="Pub.getImgUrl(item.main_pic)" width="160rpx"
															height="160rpx" radius="10rpx"></uv-image>
													</view>
													<view class="flex-1 flex flex-column flex-between pdl-18">
														<view class="flex flex-between pdl-4">
															<text
																class="font-32 font-middle">{{ item.goods_title }}</text>

														</view>
														<text
															class="font-26 c-text-3 pdt-10 pdl-6">x{{ item.goods_count }}</text>
														<text class="font-32 c-price">￥{{ item.line_price }}</text>
													</view>
												</view>
											</view>
											<view class="flex" v-else>
												<template v-for="(item,index) in order.goods" :key="item.id">
													<view class="w-160px mgr-16" v-if="index < 3">
														<uv-image :src="Pub.getImgUrl(item.main_pic)" width="160rpx"
															height="160rpx" radius="10rpx"></uv-image>
													</view>
												</template>
											</view>
										</view>
										<view class="flex flex-end pdt-12">
											<text
												class="font-26 c-status-1 flex-shrink-0">{{ order.status_text }}</text>
										</view>
									</view>
									<view class="flex flex-between mgt-24">
										<text class="font-26 c-text-3">共 {{ order.goods_num }} 件商品</text>
										<view class="flex flex-end flex-align-center">
											<text
												class="font-26 c-text-3">{{order.status == 0 || order.status == 5?'应付':'实付'}}:
											</text>
											<text class="font-36 c-price">￥{{ order.payable_money }}</text>
										</view>
									</view>
									<view class="flex flex-align-center flex-end">
										<!-- 根据订单状态显示不同按钮 -->
										<view v-if="order.status === 0" class="flex">
											<view class="w-168px h-64px mgl-24  mgt-30">
												<view class="btn-default w-168px h-100 bd-c-primary bgc-primary round"
													@tap="cancelOrder(order)">
													<text class="font-28 c-primary font-normal">取消订单</text>
												</view>
											</view>
											<view class="w-168px h-64px mgl-24 mgt-30">
												<view class="btn-primary w-168px h-100 round bgc-com-btn"
													@tap="payOrder(order)">
													<text class="font-28 font-normal">去付款</text>
												</view>
											</view>
										</view>
										<view v-else-if="order.status === 2" class="flex">
											<view class="w-168px h-64px mgl-24">
												<view class="btn-primary w-168px h-100 round bgc-com-btn"
													@tap="confirmReceive(order)">
													<text class="font-28 font-normal">确认收货</text>
												</view>
											</view>
										</view>
									</view>
								</view>
							</view>

							<!-- 空状态 -->
							<view v-else-if="tab.loaded && tab.list.length === 0" class="empty-order">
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
		onUnload,
		onShow,
		onReady
	} from '@dcloudio/uni-app'

	import {
		usePay
	} from './hooks/usePay.js'

	const {
		proxy
	} = getCurrentInstance()

	const {
		pay
	} = usePay()

	const props = defineProps(['index'])

	// 订单状态列表
	const menu = reactive({
		list: [{
				name: '全部',
				status: -1
			},
			{
				name: '待付款',
				status: 0
			},
			{
				name: '待发货',
				status: 1
			},
			{
				name: '待收货',
				status: 2
			},
			{
				name: '已完成',
				status: 3
			},
			{
				name: '已取消',
				status: 5
			}
		],
		current: props.index || 0,
		swiperCurrent: props.index || 0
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
				limit: 20,
				status: item.status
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
	const getOrderList = async (tabIndex, isLoadMore = false) => {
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
			status: tab.status,
		}
		if (tab.status == -1) {
			delete requestParams.status
		}

		// 过滤空参数
		Object.keys(requestParams).forEach(key => {
			if (requestParams[key] === '' || requestParams[key] === null || requestParams[key] ===
				undefined) {
				delete requestParams[key]
			}
		})

		try {
			// 模拟 API 请求，实际替换为真实接口
			const res = await proxy.$api.orderList(requestParams)

			// 模拟数据
			// const res = await mockGetOrderList(requestParams)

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
			console.log(pageData.value)
		} catch (error) {
			console.error('获取订单失败:', error)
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

	// 模拟 API（实际使用时替换为真实接口）
	const mockGetOrderList = (params) => {
		return new Promise((resolve) => {
			setTimeout(() => {
				const mockData = {
					code: 1,
					msg: 'success',
					data: {
						current_page: params.page,
						last_page: 3,
						total: 25,
						list: []
					}
				}

				// 生成模拟订单数据
				const startId = (params.page - 1) * params.limit
				for (let i = 0; i < params.limit && startId + i < 25; i++) {
					mockData.data.list.push({
						id: startId + i + 1,
						order_sn: `ORD${Date.now()}${startId + i}`,
						status: params.status,
						status_text: getStatusText(params.status),
						goods_name: `商品名称 ${startId + i + 1}`,
						goods_image: 'https://img.yzcdn.cn/vant/apple-1.jpg',
						count: Math.floor(Math.random() * 3) + 1,
						price: (Math.random() * 200 + 50).toFixed(2),
						total_price: ((Math.random() * 200 + 50) * (Math.floor(Math.random() *
							3) + 1)).toFixed(2),
						create_time: new Date().toLocaleDateString()
					})
				}

				resolve(mockData)
			}, 500)
		})
	}

	// 获取状态文本
	const getStatusText = (status) => {
		const statusMap = {
			'-1': '全部',
			'0': '待付款',
			'1': '待发货',
			'2': '待收货',
			'3': '已完成',
			'5': '已取消'
		}
		return statusMap[status] || '未知状态'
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
		await getOrderList(tabIndex, false)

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
		await getOrderList(tabIndex, true)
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
			getOrderList(tabIndex, false)
		}
	}

	// 取消订单
	const cancelOrder = (data) => {
		proxy.Pub.confirm('确定要取消该订单吗？').then(async () => {
			const res = await proxy.$api.cancelOrder({
				order_sn: data.order_sn
			});
			if (res.code == 1) {
				const currentTab = menu.current
				await handleRefresh(currentTab)
			}
		})
	}

	// 去付款
	const payOrder = (data) => {
		console.log('去付款', data)
		pay(data.id, data.order_sn, 7, () => {
			const currentTab = menu.current
			handleRefresh(currentTab)
		})
	}

	// 确认收货
	const confirmReceive = (data) => {
		proxy.Pub.confirm('请确认已收到商品').then(async () => {
			const res = await proxy.$api.confirmOrder({
				order_id: data.id
			});
			if (res.code == 1) {
				const currentTab = menu.current
				await handleRefresh(currentTab)
			}
		})

	}

	onLoad((options) => {
		// 如果有传入索引，跳转到对应 tab
		// if (options && options.index !== undefined) {
		// 	const index = parseInt(options.index)
		// 	menu.current = index
		// 	menu.swiperCurrent = index
		// }
		uni.$on('update_order', () => {
			handleRefresh(menu.current)
		})
	})
	onUnload(() => {
		uni.$off('update_order')
	})

	onReady(() => {
		// 页面渲染完成后，加载当前 tab 的数据
		nextTick(() => {
			const currentTab = menu.current
			getOrderList(currentTab, false)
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
		padding: 0 2px !important;
	}

	:deep(.uv-tabs__wrapper__nav__item__text) {
		font-size: 24rpx;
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
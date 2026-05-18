<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar :is-back="false" title="购物车" header-class="bgc-base"></mynavbar>
			<view class="h-600px pd-24" v-if="!$store.state.token">
				<nodata>
					<template #msg>
						<view class="pdt-40">
							<text class="c-text-4">您还未登录，</text><text class="c-primary" @tap="Pub.toLogin()">去登录</text>
						</view>
					</template>
				</nodata>
			</view>

			<!-- 使用封装的滚动组件 -->
			<base-scroll-view v-else ref="scrollViewRef" style="flex:1; height: 0;" :refresher-enabled="enableRefresher"
				:refresher-threshold="90" refresher-default-style="black" :refresher-triggered="pageData.refreshing"
				:show-load="false" @refresher-refresh="onRefresh" @refresher-restore="onRefresherRestore"
				@refresher-abort="onRefresherAbort" @load-more="onLoadMore">
				<view class="pd-24">
					<view class="bgc-primary border-radius-16 pdb-18" v-if="pageData.list.length > 0">
						<view class="pdt-28 pdl-28 pdr-28 pdb-18 flex flex-between">
							<text class="font-32">购物车商品共{{pageData.list.length}}件（已选{{selectedCount}}件）</text>
							<text class="pdl-20 font-28 c-primary" :class="{'disabled': selectedCount == 0}"
								@tap="delShopCart">删除</text>
						</view>
						<view class="pdl-28 pdr-28 pdt-18 pdb-18 flex flex-align-center"
							v-for="(item,index) in pageData.list" :key="item.id">
							<view class="pdl-4 pdt-10 pdb-10 pdr-26" @tap="toggleSelect(index)">
								<uv-icon
									:name="item.selected?Pub.getThemeImg('icon/icon_checked.png'):Pub.getThemeImg('icon/icon_check.png')"
									size="32rpx"></uv-icon>
							</view>
							<view class="w-146px h-146px"
								@tap="Pub.toPage('/pages-sub/goods/goods-detail', {id: item.id})">
								<uv-image :src="Pub.getImgUrl(item.main_pic)" width="146rpx" height="146rpx"
									radius="12rpx"></uv-image>
							</view>
							<view class="flex-auto pdl-20 flex flex-column flex-between h-146px"
								@tap="Pub.toPage('/pages-sub/goods/goods-detail', {id: item.id})">
								<text class="font-28">{{item.name}}</text>
								<view class="flex flex-align-center flex-between pdt-10">
									<text class="c-price font-32 font-middle">￥{{item.line_price}}</text>
									<!-- 数量选择器 -->
									<quantity-selector :initialQuantity="Number(item.count)"
										@change="(e)=>handleQuantityChange(e,item)" @tap.stop
										@click.stop></quantity-selector>
								</view>
							</view>
						</view>

					</view>
					<view class="h-600px" v-if="pageData.loaded && pageData.list.length == 0">
						<nodata>
							<template #msg>
								<view class="pdt-40">
									<text class="c-text-4">当前购物车空空如也，</text><text class="c-primary"
										@tap="Pub.toRootPage('/pages/category/category')">去添加</text>
								</view>
							</template>
						</nodata>
					</view>
				</view>
			</base-scroll-view>

			<!-- 底部结算栏 -->
			<view class="w-100 h-100px flex flex-between flex-align-center pdl-32 pdr-30 bgc-primary box-shadow-footer"
				v-if="$store.state.token && pageData.list.length > 0">
				<view class="flex flex-align-center flex-shrink-0" @click="toggleSelectAll">
					<check-box :checked="allSelected"></check-box>
					<text class="font-28 c-text-3 pdl-10">全选</text>
				</view>
				<view class="flex flex-column flex-align-end flex-justify-center flex-auto pdr-20">
					<view>
						<text class="font-28 c-text-3">合计:</text>
						<text class="font-32 c-price font-middle">￥{{ totalPrice }}</text>
					</view>
					<text class="c-text-3">(包邮)</text>
				</view>
				<view class="flex-shrink-0 w-206px h-76px">
					<view class="btn-primary com-btn-bgc round h-100" :class="{'btn-disabled': selectedCount == 0}"
						@tap="checkout">
						<text>去结算</text>
					</view>
				</view>
			</view>

			<com-tabbar :index="2" title="购物车"></com-tabbar>
		</view>
	</mypage>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		getCurrentInstance
	} from 'vue'
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import QuantitySelector from '@/components/widget/quantity-selector.vue'

	const {
		proxy
	} = getCurrentInstance()
	const scrollViewRef = ref(null)
	const enableRefresher = ref(true)

	// 商品列表数据
	const pageData = reactive({
		params: {},
		loadStatus: 'loadmore',
		loaded: false,
		refreshing: false,
		nomore: false,
		list: [],
	})

	const getDataList = async () => {
		pageData.loadStatus = 'loading';
		const res = await proxy.$api.shopCarList(pageData.params);
		if (res.code == 1) {
			pageData.list = res.data;
			// 给商品添加选中状态（默认不选中）
			pageData.list.forEach(item => {
				item.selected = item.selected ?? false
			})
		}
		pageData.loaded = true;
	}

	const refreshData = async () => {
		pageData.refreshing = true;
		pageData.params.page = 1;
		pageData.nomore = false;
		scrollViewRef.value?.resetLoadMore()
		await getDataList()
		pageData.refreshing = false
	}

	const reloadData = async () => {
		enableRefresher.value = false;
		await refreshData();
		enableRefresher.value = true
	}

	// 下拉刷新
	const onRefresh = () => {
		refreshData();
	}
	// 上拉加载更多
	const onLoadMore = () => {}

	// 计算已选商品数量
	const selectedCount = computed(() => {
		return pageData.list.filter(item => item.selected).length
	})

	// ===================== 计算总价（无修改，依赖正确的响应式数据） =====================
	const totalPrice = computed(() => {
		return pageData.list
			.filter(item => item.selected)
			.reduce((sum, item) => sum + (parseFloat(item.line_price) * parseInt(item.count)), 0)
			.toFixed(2)
	})

	// 计算是否全选
	const allSelected = computed(() => {
		return pageData.list.length > 0 && pageData.list.every(item => item.selected)
	})

	// 切换商品选择状态
	const toggleSelect = (index) => {
		pageData.list[index].selected = !pageData.list[index].selected
	}

	// 全选/取消全选
	const toggleSelectAll = () => {
		const newSelected = !allSelected.value
		pageData.list.forEach(item => {
			item.selected = newSelected
		})
	}

	const handleQuantityChange = (val, item) => {
		// 🔥 关键：立即修改本地count，触发计算属性更新
		item.count = val
		// 防抖调用接口更新
		proxy.Pub.debounce(async () => {
			await editShopCart(item.id, val);
		}, 500)
	}

	const editShopCart = async (id, num) => {
		const params = {
			goods_id: id,
			goods_num: num
		}
		// 等待接口完成
		const res = await proxy.$api.editShopCar(params);
		if (res.code !== 1) {
			proxy.Pub.msg('修改数量失败')
		}
	}

	// 删除选中商品
	const delShopCart = () => {
		if (selectedCount.value == 0) {
			return proxy.Pub.msg('请选择要删除的商品');
		}
		proxy.Pub.confirm(`确定删除选中的${selectedCount.value}件商品吗？`).then(async () => {
			const cartSelecteds = pageData.list.filter(item => item.selected)
			const ids = cartSelecteds.map(item => item.id)
			let params = {
				all_ids: ids.toString()
			}
			const res = await proxy.$api.delAllShopCarGoods(params)
			if (res.code == 1) {
				proxy.Pub.msg('删除成功', 'success');
				reloadData();
				uni.$emit('update_cartNum')
			}
		})
	}

	// 去结算
	const checkout = () => {
		if (selectedCount.value === 0) {
			return proxy.Pub.msg('请选择要结算的商品');
		}
		const goodsData = pageData.list.filter(item => item.selected);
		const ids = goodsData.map(item => item.id);
		let params = {
			orderParams: {
				order_way: 1,
				goods_id: ids.toString(),
				goods_num: 0,
			},
			goodsData
		}

		proxy.Pub.toPage('/pages-sub/order/order-confirm', {
			params: encodeURIComponent(JSON.stringify(params))
		});
	}

	const onRefresherRestore = () => {}
	const onRefresherAbort = () => {}

	onLoad(() => {})
	onShow(() => {
		uni.$emit('update_cartNum')
		getDataList();
	})
</script>

<style lang="scss" scoped>
</style>
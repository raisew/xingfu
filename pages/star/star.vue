<template>
	<mypage2>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar :is-back="false" title="素材" header-class="bgc-base"></mynavbar>
			<view class="pdl-24 pdr-24 pdt-10">
				<view class="w-100 h-72px bd-c-primary-light border-radius-72 overflow-hidden">
					<view class="h-100 flex-auto">
						<uv-search showAction :showAction="false" bgColor="transparent"
							:boxStyle="{'background': 'none','height': '70rpx'}"
							:actionStyle="{'background':'linear-gradient(to bottom, #7f5b42, #A3826B)', 'height': '52rpx','width':'120rpx','margin-right': '12rpx','border-radius': '52rpx','color': '#fff', 'line-height': '52rpx'}"
							searchIconColor="#A7866F" placeholder="请输入搜索关键词"></uv-search>
					</view>
				</view>
			</view>
			<!-- 使用封装的滚动组件 -->
			<base-scroll-view ref="scrollViewRef" style="flex: 1; height: 0;" :scroll-top="scrollTopValue"
				:refresher-enabled="pageData.enableRefresher" :refresher-threshold="90" refresher-default-style="black"
				:refresher-triggered="pageData.refreshing" :load-status="pageData.loadStatus" :show-load="true"
				@refresher-refresh="onRefresh" @load-more="onLoadMore">
				<view class="pdl-24 pdr-24">
					<view class="h-600px" v-if="pageData.loaded && pageData.list.length == 0">
						<nodata></nodata>
					</view>
					<view class="pdt-20" v-else>
						<view class="w-100 mgb-20 bgc-primary border-radius-16 pd-24" v-for="item in pageData.list"
							:key="item.id">
							<view class="flex flex-align-center">
								<uv-image :src="Pub.getImgUrl(item.logo_pic)" width="70rpx" height="70rpx"
									radius="70rpx"></uv-image>
								<view class="flex-auto flex flex-column pdl-16">
									<text class="font-28 font-middle">{{item.name}}</text>
									<text class="c-text-4">{{item.update_time_text}}</text>
								</view>
								<uv-icon :name="Pub.getThemeImg('icon/icon_share.png')" size="40rpx"
									@tap="showShare(item)"></uv-icon>
							</view>
							<view class="mgt-20">
								<text class="font-28">
									{{Pub.html2text(item.content)}}</text>
							</view>
							<view class="mgt-20">
								<uv-album :urls="getAlbum(item.content_pic)" multipleSize="206rpx"
									space="18rpx"></uv-album>
							</view>
						</view>
					</view>

				</view>

				<!-- 空购物车提示 -->
				<!-- <view v-if="cartItems.length === 0" class="empty-cart">
					<image src="/static/empty-cart.png" class="empty-image" mode="aspectFit"></image>
					<text class="empty-text">购物车是空的</text>
					<text class="empty-tip">快去挑选心仪的商品吧</text>
				</view> -->
			</base-scroll-view>
			<dialog-share :status="shareStatus" @on-wechat="handleWechatShare" @on-moment="handleMomentShare"
				@on-save="handleSaveMaterial" @on-close="shareStatus = 'hide'" />
			<com-tabbar :index="3" title="素材"></com-tabbar>
		</view>
	</mypage2>

</template>

<script setup>
	import {
		reactive,
		ref,
		computed,
		getCurrentInstance,
	} from 'vue'

	import {
		onLoad,
		onShow,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app'

	// 引入封装的 批量保存图片 方法
	import {
		saveMultipleImages
	} from '@/utils/modules/saveImages.js';
	// 引入通用分享弹窗
	import DialogShare from '@/components/widget/dialog-share.vue'

	import {
		useWxShare
	} from '@/hooks/useWxShare.js'

	const {
		proxy
	} = getCurrentInstance();

	// ==================== 分享核心逻辑 ====================
	// 弹窗状态
	const shareStatus = ref('hide');
	// 当前选中的 分享素材项（关键：记录点击的是哪个素材）
	const currentShareItem = ref(null);

	// 点击分享按钮 → 打开弹窗
	const showShare = (item) => {
		currentShareItem.value = item; // 保存当前素材数据
		shareStatus.value = 'show';
	}

	// 1. 微信好友分享
	const handleWechatShare = () => {
		shareStatus.value = 'hide';
		// 小程序会自动触发 onShareAppMessage 生命周期
	};

	// 2. 朋友圈分享
	const handleMomentShare = () => {
		if (!currentShareItem.value) {
			uni.showToast({
				title: '暂无分享内容',
				icon: 'none'
			});
			return;
		}
		uni.showModal({
			title: '分享到朋友圈',
			content: '请点击右上角菜单，选择"分享到朋友圈"',
			showCancel: false
		});
		shareStatus.value = 'hide';
	};

	// 3. 保存当前素材的所有图片（批量保存）
	const handleSaveMaterial = async () => {
		shareStatus.value = 'hide';
		const item = currentShareItem.value;
		if (!item || !item.content_pic) {
			uni.showToast({
				title: '暂无图片可保存',
				icon: 'none'
			});
			return;
		}
		// 调用封装方法 批量保存
		await saveMultipleImages(getAlbum(item.content_pic)).catch((err) => {
			console.log('保存出错', err);
		});
	};

	// 4. 关闭分享弹窗
	const handleShareClose = () => {
		shareStatus.value = 'hide';
		currentShareItem.value = null; // 清空选中数据
	};


	// ==================== 小程序全局分享配置 ====================

	useWxShare(() => ({
		title: currentShareItem.value.name || '素材分享',
		imageUrl: proxy.Pub.getImgUrl(currentShareItem.value.logo_pic),
		path: `/pages-sub/star/star-detail?id=${currentShareItem.value.id}`,
		query: `id=${currentShareItem.value.id}`
	}))

	// 分享给微信
	// onShareAppMessage(() => {
	// 	const item = currentShareItem.value;
	// 	if (!item) return {};
	// 	return {
	// 		title: item.name || '素材分享',
	// 		path: `/pages-sub/star/star-detail?id=${item.id}`, // 跳转到素材详情（自行修改路径）
	// 		imageUrl: proxy.Pub.getImgUrl(item.logo_pic) // 分享封面：第一张图
	// 	};
	// });

	// 分享到朋友圈
	// onShareTimeline(() => {
	// 	const item = currentShareItem.value;
	// 	if (!item) return {};
	// 	return {
	// 		title: item.name || '素材分享',
	// 		query: `id=${item.id}`,
	// 		imageUrl: proxy.Pub.getImgUrl(item.logo_pic)
	// 	};
	// });

	// ==================== 原有列表逻辑（完全不变） ====================
	const scrollViewRef = ref(null)
	const scrollTopValue = ref(0);

	const pageData = reactive({
		params: {
			page: 1,
			limit: 20
		},
		enableRefresher: true,
		loadStatus: 'loadmore',
		loaded: false,
		refreshing: false,
		nomore: false,
		list: [],
	})

	const getData = async (isMore) => {
		pageData.loadStatus = 'loading';
		const res = await proxy.$api.library(pageData.params);
		if (res.code == 1) {
			const resData = res.data;
			pageData.list = isMore ? [...pageData.list, ...resData.data] : resData.data;
			pageData.loadStatus = Number(resData.current_page) >= Number(resData.last_page) ? 'nomore' :
				'loadmore';
		}
		pageData.loaded = true;
	}

	const refreshData = async () => {
		pageData.refreshing = true;
		pageData.params.page = 1;
		pageData.nomore = false;
		scrollViewRef.value?.resetLoadMore()
		await getData()
		pageData.refreshing = false
	}

	const loadMore = () => {
		if (pageData.loadStatus == 'loadmore') {
			++pageData.params.page;
			getData(true);
		}
	}

	const reloadData = async () => {
		pageData.enableRefresher = false;
		await refreshData();
		scrollTopValue.value = 1
		setTimeout(() => {
			scrollTopValue.value = 0
		}, 10)
		pageData.enableRefresher = true
	}

	const getAlbum = (data) => {
		const dataList = data.split(',');
		return dataList.map((item) => proxy.Pub.getImgUrl(item));
	}

	const onRefresh = () => refreshData();
	const onLoadMore = () => loadMore();
	const onRefresherRestore = () => console.log('刷新完成');
	const onRefresherAbort = () => console.log('刷新中止');

	onLoad((options) => {
		getData()
		if (options.id) {
			// 自动跳转到详情页
			uni.navigateTo({
				url: `/pages-sub/star/star-detail?id=${options.id}`
			})
		}
	});
	onShow(() => {});
</script>

<style lang="scss" scoped>
	:deep(.uv-album__row__wrapper) {
		border-radius: 10rpx;
		overflow: hidden;
	}
</style>
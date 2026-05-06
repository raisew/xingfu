<template>
	<mypage>
		<mynavbar title="提现记录" immersive isOpacity :scrollTop="scrollTop">
		</mynavbar>
		<view class="position-relative">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<uv-image :src="Pub.getThemeImg('image/bg_wallet.png')" width="100%" height="442rpx"></uv-image>
			</view>
			<view class="position-relative z-index-5">
				<view class="status-bar"></view>
				<view class="h-180px"></view>
				<view class="pd-24 flex flex-column flex-align-center">
					<!-- <view class="w-662px h-66px bgc-gradient flex flex-between flex-align-center pdl-24 pdr-20"
						style="border-radius: 16px 16px 0 0; border: 1px solid #fff; border-bottom: none;"
						@tap="Pub.toPage('/pages-sub/user/real-name')">
						<view class="flex flex-align flex-1">
							<uv-icon :name="Pub.getThemeImg('icon/realname.png')" size="36rpx"></uv-icon>
							<text class="font-26 c-primary-dark font-middle pdl-12">实名认证</text>
						</view>
						<view class="flex flex-align">
							<text class="c-primary" v-if="$store.state.userinfo.id_card == 1">已实名</text>
							<text class="c-status-1" v-else>未实名</text>
							<uv-icon name="arrow-right" size="28rpx" color="#A35E2E"></uv-icon>
						</view>
					</view> -->
					<view class="w-100 bgc-primary h-200px flex pdt-40" style="border-radius: 16rpx 16rpx 0 0;">
						<!-- <view class="flex-1 flex flex-column flex-align-center pdl-10 pdr-10">
							<text class="font-32 c-text-3">总收益</text>
							<text class="font-40 font-middle pdt-20">{{pageData.all_money}}</text>
						</view> -->
						<view class="flex-1 flex flex-column flex-align-center pdl-10 pdr-10">
							<text class="font-32 c-text-3">可提现</text>
							<text class="font-40 c-price font-middle pdt-20">{{pageData.can_withdraw}}</text>
						</view>
						<view class="flex-1 flex flex-column flex-align-center pdl-10 pdr-10">
							<text class="font-32 c-text-3">已提现</text>
							<text class="font-40 font-middle pdt-20">{{pageData.withdraw_money}}</text>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 mgt-24">
					<text class="font-36 font-middle">提现记录</text>
				</view>
				<uv-sticky :offset-top="(40+Pub.winInfo().statusBarHeight)+'px'" custom-nav-height="0"
					bgColor="#fffaf6">
					<uv-tabs ref="tabs" :current="tabIndex" :list="tabList" :scrollable="true" :line-width="20"
						:active-style="{'color': '#7D5941'}" :inactive-style="{'color': '#655D57'}" lineColor="#7D5941"
						:customStyle="{'background-color': '#FFFAF6'}" :item-style="{'padding':'20rpx 24rpx'}"
						@change="handleTabChange" class="order-tabs"></uv-tabs>
				</uv-sticky>
				<view class="pdl-24 pdr-24 pdt-24">
					<view class="pd-32 bgc-primary border-radius-16 mgb-16" v-for="item in pageData.list"
						:key="item.id">
						<view class="flex flex-between">
							<text class="flex-1 pdr-12 font-32 font-middle" :class="[
    item.status === 2  ? 'c-status-1' : 
    item.status == 1 && item.confirm_status == 1 ? 'c-status-2' : 'c-primary'
  ]">{{statusText(item.status, item.confirm_status)}}</text>
							<text class="font-32 c-primary font-middle">￥{{item.withdraw_money}}</text>
						</view>
						<view class="pdt-20 flex flex-align-center flex-between h-60px">
							<text class="c-text-3">{{Pub.toDateTime(item.create_time)}}</text>
							<view class="w-168px h-60px" v-if="item.status ==1 && item.confirm_status == 0">
								<view class="btn-primary w-168px h-100 round bgc-com-btn" @tap="goWithdraw(item)">
									<text class="font-28 font-normal">去提现</text>
								</view>
							</view>
						</view>
					</view>
					<nodata v-if="pageData.loaded && pageData.list.length == 0"></nodata>
					<myloadmore :status="pageData.loadStatus" v-if="pageData.list.length != 0"></myloadmore>
				</view>

			</view>
		</view>
		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button class="btn-primary bgc-com-btn round" @tap="Pub.toBack()">
					<text class="font-34">去提现</text>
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

	const tabIndex = ref(0);
	const tabList = ref([{
		name: '本周',
		time: 1
	}, {
		name: '本月',
		time: 0
	}, {
		name: '全部',
		time: ''
	}])
	const handleTabChange = (e) => {
		console.log(e);
		if (tabIndex.value !== e.index) {
			tabIndex.value = e.index;
			reloadData();
		}
	}
	const pageData = reactive({
		params: {
			page: 1,
			limit: 10,
			time: tabList.value[tabIndex.value].time || 1
		},
		loadStatus: 'loadmore',
		nomore: false,
		list: [],
		loaded: false,
		can_withdraw: '-',
		withdraw_money: '-',
	})
	const getData = async (isMore, callback) => {
		pageData.loadStatus = 'loading';
		const res = await proxy.$api.withdrawLog(proxy.Pub.formatParams(pageData.params));
		if (res.code == 1) {
			const resData = res.data;
			const listData = resData.list;
			pageData.can_withdraw = resData.can_withdraw;
			pageData.withdraw_money = resData.withdraw_money;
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
		pageData.params.time = tabList.value[tabIndex.value].time;
		getData();
	}
	const loadMore = () => {
		if (pageData.loadStatus == 'loadmore') {
			++pageData.params.page;
			getData(true);
		}
	}
	const statusText = (type, status) => {
		const typeMap = {
			0: '处理中',
			1: '提现审核成功',
			2: '提现失败',
		}
		if (status == 1 && type == 1) {
			return '提现成功已到账'
		}
		return typeMap[type] || '提现失败'
	}

	const toWithdraw = () => {
		const userinfo = proxy.Pub.getStore('userinfo');
		if (userinfo.id_card == 0) {
			proxy.Pub.msg('请先实名认证！').then(() => proxy.Pub.toPage('/pages-sub/user/real-name'))
		} else {
			proxy.Pub.toPage('/pages-sub/user/withdraw')
		}
	}

	const goWithdraw = async (data) => {
		let params = {
			withdraw_id: data.id
		}
		const res = await proxy.$api.goWithdraw(params);
		if (res.code == 1) {
			await confirmMerchantTransfer(res.data.package_info);
			reloadData()
		}
	}
	const confirmMerchantTransfer = (packageStr, mchId = '1743847169') => {
		return new Promise((resolve, reject) => {
			if (!uni.canIUse('requestMerchantTransfer')) {
				uni.showToast({
					title: '微信版本过低，请升级',
					icon: 'none'
				})
				return reject('版本不支持')
			}

			const appId = uni.getAccountInfoSync().miniProgram.appId

			uni.showLoading({
				title: '确认收款中...'
			})

			uni.requestMerchantTransfer({
				appId,
				mchId,
				package: packageStr,
				success: (res) => {
					uni.showToast({
						title: '收款成功，已到账零钱',
						icon: 'success'
					})
					resolve(res)
				},
				fail: (err) => {
					uni.showToast({
						title: '收款取消/失败',
						icon: 'none'
					})
					reject(err)
				},
				complete: () => {
					uni.hideLoading()
				}
			})
		})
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
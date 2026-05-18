<template>
	<mypage>
		<gradient-navbar ref="navbar" :thresholdHeight="100" :opacityThreshold="0.5" :scrollTop="scrollTop"
			@opacityChange="onOpacityChange">
			<mynavbar :is-back="false" title="我的" headerClass="bg-transparent" v-show="statusType == 'black'">
			</mynavbar>
		</gradient-navbar>
		<view class="position-relative">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<uv-image :src="Pub.getThemeImg('image/bg_mine.png')" width="100%" height="560rpx"></uv-image>
			</view>
			<view class="position-relative z-index-5 pdb-20">

				<view class="h-90px"></view>

				<view class="flex flex-column flex-align-center pd-20" @tap="clickUser">
					<view class="h-152px mgt-20" v-if="$store.state.token">
						<uv-image :src="Pub.getImgUrl($store.state.userinfo.avatar)" width="152rpx" height="152rpx"
							radius="152rpx"></uv-image>
					</view>
					<view class="w-152px h-152px bgc-base flex flex-align-center flex-justify-center"
						style="border-radius: 152rpx;" v-else>
						<uv-icon name="account-fill" size="100rpx" color="#cdcbcb"></uv-icon>
					</view>
					<text
						class="font-40 c-white mgt-14">{{$store.state.token?$store.state.userinfo.nickname || '':'点击登录'}}</text>
					<view class="h-42px">
						<view
							class="inline-block position-relative h-42px com-btn-bgc border-radius-42 mgt-16 pdl-50 pdr-20"
							v-if="$store.state.token">
							<view class="position-absolute" style="top: -10rpx; left: -16rpx;">
								<uv-icon :name="Pub.getThemeImg('icon/v.png')" size="60rpx"></uv-icon>
							</view>
							<text class="c-white"
								style="line-height: 42rpx;">{{$store.state.userinfo.level_text}}</text>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 mgt-30">
					<view class="w-100 h-160px bgc-primary border-radius-16 flex flex-justify-center c-text-3">
						<view class="h-100 flex-1 flex flex-column flex-align-center flex-justify-center"
							@tap="Pub.toUserPage('/pages-sub/user/wallet')">
							<text class="font-28">星钱包</text>
							<text class="font-30 font-middle mgt-20">{{$store.state.userinfo.money || 0}}</text>
						</view>
						<view class="h-100 flex-1 flex flex-column flex-align-center flex-justify-center"
							@tap="Pub.toUserPage('/pages-sub/user/score')">
							<text class="font-28">星积分</text>
							<text class="font-30 font-middle mgt-20">{{$store.state.userinfo.score || 0}}</text>
						</view>
						<view class="h-100 flex-1 flex flex-column flex-align-center flex-justify-center"
							@tap="Pub.toUserPage('/pages-sub/user/team')">
							<text class="font-28">星团队</text>
							<text class="font-30 font-middle mgt-20">{{$store.state.userinfo.jt_num || 0}}</text>
						</view>
						<view class="h-100 flex-1 flex flex-column flex-align-center flex-justify-center"
							@tap="Pub.toUserPage('/pages-sub/user/share')">
							<text class="font-28">星分享</text>
							<uv-icon :name="Pub.getThemeImg('icon/icon_qrcode.png')" size="48rpx"
								class="mgt-12"></uv-icon>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 mgt-20">
					<view class="bgc-primary border-radius-16 pdt-32 pdb-32">
						<view class="flex flex-between flex-align-center pdl-28 pdr-28 pdb-20">
							<text class="font-34 font-bold">我的订单</text>
							<view class="flex flex-end flex-align-center"
								@click="Pub.toUserPage('/pages-sub/order/order')">
								<text class="font-28 c-text-3">全部</text>
								<uv-icon name="arrow-right" size="28rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
						<view class="flex flex-justify-center">
							<view class="flex-1 flex flex-column flex-align-center"
								@click="Pub.toUserPage('/pages-sub/order/order', {index: 1})">
								<view class="position-relative">
									<uv-icon :name="Pub.getThemeImg('icon/daifukuan.png')" size="64rpx"></uv-icon>
									<!-- <view class="position-absolute top-0" style="left: 90%;">
										<uv-badge type="error" max="99" :value="3"></uv-badge>
									</view> -->

								</view>
								<text class="font-26">待付款</text>
							</view>
							<view class="flex-1 flex flex-column flex-align-center"
								@click="Pub.toUserPage('/pages-sub/order/order', {index: 2})">
								<view class="position-relative">
									<uv-icon :name="Pub.getThemeImg('icon/daifahuo.png')" size="64rpx"></uv-icon>
									<text class="font-26">待发货</text>
									<!-- <view class="position-absolute top-0" style="left: 90%;">
										<uv-badge type="error" max="99" :value="3"></uv-badge>
									</view> -->
								</view>
							</view>
							<view class="flex-1 flex flex-column flex-align-center"
								@click="Pub.toUserPage('/pages-sub/order/order', {index: 3})">
								<view class="position-relative">
									<uv-icon :name="Pub.getThemeImg('icon/daishouhuo.png')" size="64rpx"></uv-icon>
									<!-- <view class="position-absolute top-0" style="left: 90%;">
										<uv-badge type="error" max="99" :value="3"></uv-badge>
									</view> -->

								</view>
								<text class="font-26">待收货</text>
							</view>
							<view class="flex-1 flex flex-column flex-align-center"
								@click="Pub.toUserPage('/pages-sub/order/order', {index: 4})">
								<uv-icon :name="Pub.getThemeImg('icon/yiwancheng.png')" size="64rpx"></uv-icon>
								<text class="font-26">已完成</text>
							</view>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 pdt-20">
					<view class="bgc-primary border-radius-16">
						<view class="flex flex-align-center h-112px click-effect"
							@tap="Pub.toUserPage('/pages-sub/user/coupon')">
							<view class="pdl-28 pdr-18">
								<uv-icon :name="Pub.getThemeImg('icon/youhuiquan.png')" size="36rpx"></uv-icon>
							</view>
							<view class="flex-auto">
								<text class="font-30">优惠券</text>
							</view>
							<view class="pdr-40">
								<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
						<view class="flex flex-align-center h-112px click-effect"
							@tap="Pub.toUserPage('/pages-sub/user/collection')">
							<view class="pdl-28 pdr-18">
								<uv-icon :name="Pub.getThemeImg('icon/wodeshoucang.png')" size="36rpx"></uv-icon>
							</view>
							<view class="flex-auto">
								<text class="font-30">我的收藏</text>
							</view>
							<view class="pdr-40">
								<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
						<view class="flex flex-align-center h-112px click-effect"
							@tap="Pub.toPage('/pages-sub/user/member-rights')">
							<view class="pdl-28 pdr-18">
								<uv-icon :name="Pub.getThemeImg('icon/huiyuanquanyi.png')" size="36rpx"></uv-icon>
							</view>
							<view class="flex-auto">
								<text class="font-30">会员权益</text>
							</view>
							<view class="pdr-40">
								<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
						<view class="flex flex-align-center h-112px click-effect"
							@tap="Pub.toPage('/pages-sub/user/about')">
							<view class="pdl-28 pdr-18">
								<uv-icon :name="Pub.getThemeImg('icon/guanyuwomen.png')" size="36rpx"></uv-icon>
							</view>
							<view class="flex-auto">
								<text class="font-30">关于我们</text>
							</view>
							<view class="pdr-40">
								<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
					</view>
				</view>
				<view class="pdl-24 pdr-24 mgt-20" @tap="logout" v-if="$store.state.token">
					<view class="bgc-primary border-radius-16">
						<view class="flex flex-align-center h-112px click-effect">
							<view class="pdl-28 pdr-18">
								<uv-icon :name="Pub.getThemeImg('icon/tuichudenglu.png')" size="36rpx"></uv-icon>
							</view>
							<view class="flex-auto">
								<text class="font-30">退出登录</text>
							</view>
							<view class="pdr-40">
								<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
							</view>
						</view>
					</view>
				</view>
				<!-- <view class=" mgt-60">
					<view class="flex flex-column flex-align-center pdl-24 pdr-24">
						<view class="flex flex-justify-center">
							<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="28rpx"></uv-icon>
							<text class="font-34 font-middle mgt-10 pdl-10 pdr-10">关于我们</text>
							<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="28rpx"></uv-icon>
						</view>
						<text class="font-22 c-text-4 mgt-4">ABOUT US</text>
					</view>
					<view class="pdt-16">
						<uv-scroll-list :indicator="false" indicatorColor="#fff0f0" indicatorActiveColor="#f56c6c">
							<view class="scroll-content">
								<view
									class="scroll-item w-224px h-342px mgl-8 mgr-8 border-radius-16 overflow-hidden position-relative"
									v-for="item in aboutus" :key="item.id">
									<uv-image :src="Pub.getImgUrl(item.image)" width="100%" height="342rpx"></uv-image>
									<view class="position-absolute top-0 left-0 w-100 h-100 shadow-bg"></view>
									<view
										class="position-absolute left-0 bottom-0 w-100 flex flex-justify-center pd-20">
										<text class="font-34 c-white">{{item.title}}</text>
									</view>
								</view>

							</view>
						</uv-scroll-list>
					</view>
				</view> -->
				<!-- <view class="pdl-24 pdr-24 mgt-60 pdb-60">
					<view class="flex flex-column flex-align-center">
						<view class="flex flex-justify-center">
							<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="28rpx"></uv-icon>
							<text class="font-34 font-middle mgt-10 pdl-10 pdr-10">联系客服</text>
							<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="28rpx"></uv-icon>
						</view>
						<text class="font-22 c-text-4 mgt-4">CONTACT CUSTOMER SERVICE</text>
					</view>
					<view class="flex flex-justify-center mgt-30">
						<uv-image :src="Pub.getImgUrl(server.server_qrcode)" width="200rpx" height="200rpx"></uv-image>
					</view>
					<view class="mgt-24 flex flex-justify-center">
						<view
							class="flex flex-align-center flex-justify-center bd-c-primary-light-top bd-c-primary-light-bottom pdt-16 pdb-16">
							<view class="flex flex-column" style="line-height: 18rpx;">
								<text class="font-18">咨询</text>
								<text class="font-18">热线</text>
							</view>
							<view class="flex-align-self-start pdl-10 pdr-10 pdt-4">
								<uv-icon :name="Pub.getThemeImg('icon/icon_tel.png')" size="16rpx"></uv-icon>
							</view>
							<text class="font-38 font-bold c-primary"
								@tap="uni.makePhoneCall({phoneNumber:server.server_phone})">{{server.server_phone}}</text>
						</view>
					</view>
				</view> -->
			</view>
		</view>
		<com-tabbar :index="4" title="我的"></com-tabbar>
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
		onUnload,
		onShow,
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
		if (event.scrollTop > 50) {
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

	const clickUser = () => {
		if (proxy.Pub.hasLogin()) {
			proxy.Pub.toPage('/pages-sub/user/personal')
		} else {
			proxy.Pub.toLogin();
		}
	}

	const getUserInfo = async () => {
		const res = await proxy.$api.userDetail();
		console.log(res);
		if (res.code == 1) {
			proxy.Pub.setStore('setUserinfo', res.data);
		}
	}

	const aboutus = ref([]);
	const getAboutUs = async () => {
		const res = await proxy.$api.aboutUs();
		if (res.code == 1) {
			aboutus.value = res.data;
		}
	}
	const server = ref({});
	const getServer = async () => {
		const res = await proxy.$api.getServer();
		if (res.code == 1) {
			server.value = res.data;
		}
	}

	const logout = () => {
		proxy.Pub.confirm('您确定要退出登录吗？').then(() => {
			proxy.Pub.setStore('rmStore');
			uni.removeStorageSync('invite_code');
			proxy.Pub.toLogin();
		})
	}

	// 监听页面滚动
	onPageScroll((e) => {
		scrollTop.value = e.scrollTop;
		// console.log('页面滚动位置：', scrollTop.value);
	});
	onLoad(() => {
		// getAboutUs();
		// getServer();
	})
	onShow(() => {
		getUserInfo();
	})
</script>

<style lang="scss" scoped>
	.scroll-content {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		padding-left: 16rpx;
		padding-right: 16rpx;
	}
</style>
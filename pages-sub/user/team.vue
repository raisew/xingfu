<template>
	<mypage>
		<mynavbar title="星团队" immersive isOpacity :scrollTop="scrollTop">
		</mynavbar>
		<view class="position-relative">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<view class="w-100  bgc-c-primary-light" :style="{'height': (40 + Pub.winInfo().statusBarHeight)+'px'}">
				</view>
			</view>
			<view class="position-relative z-index-5 safe-area-inset-bottom">
				<view :style="{'height': (39 + Pub.winInfo().statusBarHeight)+'px'}"></view>
				<view class="pd-24 bgc-c-primary-light" style="border-radius: 0 0 30rpx 30rpx; padding-bottom: 34rpx;">
					<view class="flex flex-align-center flex-between">
						<view class="flex-1 flex flex-align-center">
							<view
								class="w-160px h-146px border-radius-16 flex flex-column flex-justify-center flex-align-center mgl-20 mgr-20"
								:style="pageData.params.type == 1 
						      ? 'background-color: rgba(255, 253, 253, 0.85); border: 1px solid #fff;' 
						      : 'background-color: rgba(255, 253, 253, 0.2); border: 1px solid rgba(255,255,255,0.2);'"
								@tap="changeType('1')">
								<text class="font-32"
									:class="pageData.params.type == 1 ? 'c-primary' : 'c-white'">直推</text>
								<text class="font-48 font-middle pdt-8"
									:class="pageData.params.type == 1 ? 'c-price' : 'c-white'">{{pageData.child}}</text>
							</view>
							<view
								class="w-160px h-146px border-radius-16 flex flex-column flex-justify-center flex-align-center mgl-20 mgr-20"
								:style="pageData.params.type == 0 
						      ? 'background-color: rgba(255, 253, 253, 0.85); border: 1px solid #fff;' 
						      : 'background-color: rgba(255, 253, 253, 0.2); border: 1px solid rgba(255,255,255,0.2);'"
								@tap="changeType('0')">
								<text class="font-32"
									:class="pageData.params.type == 0 ? 'c-primary' : 'c-white'">团队</text>
								<text class="font-48 font-middle pdt-8"
									:class="pageData.params.type == 0 ? 'c-price' : 'c-white'">{{pageData.teem_num}}</text>
							</view>
						</view>
						<view
							class="inline-block mgr-20 position-relative h-60px com-btn-bgc border-radius-60 pdl-50 pdr-20">
							<view class="position-absolute" style="top: -25rpx; left: -36rpx;">
								<uv-icon :name="Pub.getThemeImg('icon/v.png')" size="90rpx"></uv-icon>
							</view>
							<text class="font-34 c-white font-middle"
								style="line-height: 60rpx;">{{$store.state.userinfo.level_text}}</text>
						</view>
					</view>
				</view>
				<view class="pd-24">
					<uv-sticky :offset-top="(39+Pub.winInfo().statusBarHeight)+'px'" custom-nav-height="0"
						bgColor="#fffaf6">
						<view class="h-100px bgc-gradient bd-white flex flex-align-center">
							<view class="flex-1 pdl-30">
								<text class="font-32 c-primary font-middle">用户昵称</text>
							</view>
							<view class="flex-1 pdl-10 pdr-10 flex flex-justify-center">
								<text class="font-32 c-primary font-middle">手机号</text>
							</view>
							<view class="flex-1 pdr-30 flex flex-end">
								<text class="font-32 c-primary font-middle">加入时间</text>
							</view>
						</view>
					</uv-sticky>
					<view class="h-92px bd-white flex flex-align-center" :class="index % 2==1?'bgc-primary':'bgc-td'"
						v-for="(item,index) in pageData.list" :key="item.id">
						<view class="flex-1 pdl-30">
							<text class="font-28 c-text-3">{{item.username}}</text>
						</view>
						<view class="flex-1 pdl-10 pdr-10 flex flex-justify-center">
							<text class="font-30 c-text-3">{{Pub.formatPhone(item.mobile)}}</text>
						</view>
						<view class="flex-1 pdr-30 flex flex-end">
							<text class="font-28 c-text-3">{{Pub.toDate(item.jointime)}}</text>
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
	const onOpacityChange = () => {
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
			type: 1
		},
		loadStatus: 'loadmore',
		nomore: false,
		list: [],
		loaded: false,
		child: '-',
		teem_num: '-',
	})
	const getData = async (isMore, callback) => {
		pageData.loadStatus = 'loading';
		const res = await proxy.$api.team(pageData.params);
		if (res.code == 1) {
			const resData = res.data;
			const listData = resData.list;
			pageData.child = resData.child;
			pageData.teem_num = resData.teem_num;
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
	const changeType = (type) => {
		if (type == pageData.params.type) {
			return false;
		}
		pageData.params.type = type;
		reloadData();
	}
	const typeText = (type) => {
		const typeMap = {
			1: '推广提成',
			3: '商品退货',
		}
		return typeMap[type] || '商品购买'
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
		getData()
	})
	onShow(() => {})
</script>

<style lang="scss" scoped>

</style>
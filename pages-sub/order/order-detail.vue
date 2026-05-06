<template>
	<mypage>
		<mynavbar title="订单详情" immersive isOpacity :scrollTop="scrollTop">
		</mynavbar>
		<view class="position-relative">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<view class="w-100 h-520px" style="background: linear-gradient(to bottom, #A78670 0%, #c8b0a1 50%, #fffaf6 100%); border-radius: 0 0 30rpx 30rpx;
">
				</view>
			</view>
			<view class="position-relative z-index-5">
				<view :style="{'height': (39 + Pub.winInfo().statusBarHeight)+'px'}"></view>
				<view class="pd-24">
					<view class="bgc-primary border-radius-16 pdl-24 pdr-24 pdt-30 pdb-30 flex">
						<view class="pdt-8 pdr-12">
							<uv-icon :name="Pub.getThemeImg('icon/localtion_black.png')" size="28rpx"></uv-icon>
						</view>
						<view class="flex-1">
							<view class="flex flex-align-center pdb-14">
								<text class="font-30 font-middle">{{pageData.consignee_name}}</text>
								<text class="font-30 pdl-14">{{pageData.consignee_mobile}}</text>
							</view>
							<text class="c-text-3">{{pageData.address}}</text>
						</view>
					</view>
					<view class="bgc-primary border-radius-16 pdl-24 pdr-24 pdt-20 pdb-20 mgt-20">
						<view class="flex">
							<view class="flex-1">
								<view class="flex pdt-10 pdb-10" v-for="item in pageData.goods" :key="item.id">
									<uv-image :src="Pub.getImgUrl(item.main_pic)" width="110rpx" height="110rpx"
										radius="8rpx"></uv-image>
									<view class="flex-1 flex flex-column pdl-18">
										<text class="font-28">{{item.goods_title}}</text>
										<text class="font-26 c-text-3">×{{item.goods_count || 1}}</text>
										<text class="font-32 c-price">￥{{item.goods_price}}</text>
									</view>
								</view>

							</view>
							<view><text class="font-28 c-status-1">{{pageData.status_text}}</text></view>
						</view>
						<view class="flex flex-between pdt-24 pdb-24 bd-base-bottom">
							<text class="font-28">{{pageData.status == 0|| pageData.status == 5?'应付款':'实付款'}}</text>
							<view class="font-28">
								<text>共</text> <text class="c-price">{{pageData.goods_num}}</text>
								<text>件商品，共计：</text><text
									class="font-32 c-price font-middle">￥{{pageData.payable_money}}</text>
							</view>
						</view>
						<view class="mgt-16">
							<view class="flex flex-between pdt-16 pdb-16 font-26">
								<text>折扣比例</text>
								<text>{{pageData.give_num || 100}}%</text>
							</view>
							<view class="flex flex-between pdt-16 pdb-16 font-26">
								<text>微信支付</text>
								<text>￥{{pageData.wechat_pay || 0}}</text>
							</view>
							<view class="flex flex-between pdt-16 pdb-16 font-26">
								<text>余额支付</text>
								<text>￥{{pageData.cost_money || 0}}</text>
							</view>
							<view class="flex flex-between pdt-16 pdb-16 font-26">
								<text>积分抵扣</text>
								<text>￥{{Number(pageData.cost_integral)*1e6/(1e8) || 0}}</text>
							</view>
							<view class="flex flex-between pdt-16 pdb-16 font-26">
								<text>优惠券抵扣</text>
								<text>￥{{pageData.card_money || 0}}</text>
							</view>
						</view>
					</view>
					<view class="bgc-primary border-radius-16 pd-24 mgt-20">
						<view class="pdt-10 pdb-10"><text class="font-32 font-middle">订单信息</text></view>
						<view>
							<view class="flex flex-between pdt-16 pdb-16">
								<text class="font-26 c-text-3">订单编号</text>
								<text>{{pageData.order_sn}}</text>
							</view>
							<view v-if="pageData.status == 2 || pageData.status == 3">
								<view class="flex flex-between pdt-16 pdb-16">
									<text class="font-26 c-text-3">物流公司</text>
									<text>{{pageData.goods[0].express_name}}</text>
								</view>
								<view class="flex flex-between pdt-16 pdb-16">
									<text class="font-26 c-text-3">快递单号</text>
									<view class="flex flex-align-center flex-end">
										<text>{{pageData.goods[0].express_sn}}</text>
										<text class="c-primary-light pdl-12"
											@tap="Pub.copy(pageData.goods[0].express_sn)">复制</text>
									</view>
								</view>
							</view>
							<view class="flex flex-between pdt-16 pdb-16">
								<text class="font-26 c-text-3">购买时间</text>
								<text>{{Pub.toDateTime(pageData.create_time)}}</text>
							</view>
							<view class="flex flex-between pdt-16 pdb-16"
								v-if="pageData.status == 2 || pageData.status == 3">
								<text class="font-26 c-text-3">发货时间</text>
								<text>{{Pub.toDateTime(pageData.express_time)}}</text>
							</view>
						</view>
					</view>
				</view>



			</view>
		</view>
		<myfooter v-if="pageData.status == 0 || pageData.status == 2">
			<view class="pd-24 flex">
				<view class="flex-1 pdl-8 pdr-8" v-if="pageData.status == 0">
					<button class="btn-default w-168px bd-c-primary bgc-primary round" style="height: 80rpx;"
						@tap="cancelOrder(pageData)">
						<text class="font-30">取消订单</text>
					</button>
				</view>
				<view class="flex-1 pdl-8 pdr-8" v-if="pageData.status == 0" @tap="payOrder(pageData)">
					<button class="btn-primary bgc-com-btn round" style="height: 80rpx;">
						<text class="font-30">去付款</text>
					</button>
				</view>
				<view class="flex-1 pdl-8 pdr-8" v-if="pageData.status == 2" @tap="confirmOrder(pageData)">
					<button class="btn-primary bgc-com-btn round" style="height: 80rpx;">
						<text class=" font-30">确认收货</text>
					</button>
				</view>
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
		onPageScroll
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

	const props = defineProps(['id']);
	const pageData = ref({});
	const getData = async () => {
		const res = await proxy.$api.orderDetail({
			order_id: props.id
		});
		if (res.code == 1) {
			pageData.value = res.data;
		}
	}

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

	// 取消订单
	const cancelOrder = (data) => {
		proxy.Pub.confirm('确定要取消该订单吗？').then(async () => {
			const res = await proxy.$api.cancelOrder({
				order_sn: data.order_sn
			});
			if (res.code == 1) {
				uni.$emit('update_order');
				getData();
			}
		})
	}

	// 去付款
	const payOrder = (data) => {
		console.log('去付款', data)
		pay(data.id, data.order_sn, 7, () => {
			uni.$emit('update_order');
			uni.$emit('update_userinfo');
			getData();
		})
	}

	// 确认收货
	const confirmOrder = (data) => {
		proxy.Pub.confirm('请确认已收到商品').then(async () => {
			const res = await proxy.$api.confirmOrder({
				order_id: data.id
			});
			if (res.code == 1) {
				uni.$emit('update_order');
				getData();
			}
		})

	}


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
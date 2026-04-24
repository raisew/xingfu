<template>
	<mypage>
		<mynavbar title="确认订单"></mynavbar>
		<view class="pd-24">
			<!-- 地址区域 -->
			<view class="h-150px bgc-primary border-radius-16 flex flex-align-center flex-justify-center"
				@tap="Pub.toPage('/pages-sub/user/address',{'isChooseAddress': 1})" v-if="!$store.state.addressInfo.id">
				<uv-icon :name="Pub.getThemeImg('icon/add.png')" size="38rpx"></uv-icon>
				<text class="font-32 font-middle pdl-12 pdr-12">添加地址</text>
			</view>
			<view class="h-150px bgc-primary border-radius-16 flex flex-align-center pdl-20 pdr-20"
				@tap="Pub.toPage('/pages-sub/user/address',{'isChooseAddress': 1})" v-else>
				<uv-icon :name="Pub.getThemeImg('icon/localtion.png')" size="36rpx"></uv-icon>
				<view class="pdl-16 pdr-16 flex flex-column flex-1">
					<text
						class="font-30 font-middle line-height-1-1">{{$store.state.addressInfo.province_name}}{{$store.state.addressInfo.city_name}}{{$store.state.addressInfo.area_name}}{{$store.state.addressInfo.detail}}</text>
					<view class="flex flex-align-center mgt-10">
						<text class="font-26 c-text-3">{{$store.state.addressInfo.consignee_name}}</text>
						<text class="font-26 c-text-3 pdl-32">{{$store.state.addressInfo.consignee_mobile}}</text>
					</view>
				</view>
				<uv-icon name="arrow-right"></uv-icon>
			</view>

			<!-- 商品+费用区域 -->
			<view class="bgc-primary mgt-20 pd-24">
				<view class="flex flex-align-center pdt-8 pdb-22" v-for="item in pageData.goodsData" :key="item.id">
					<uv-image :src="Pub.getImgUrl(item.main_pic)" width="110rpx" height="110rpx"
						radius="10rpx"></uv-image>
					<view class="flex-1 pdl-18 flex flex-column">
						<text class="font-28 text-overflow-1">{{item.name}}</text>
						<text class="font-26 c-text-3 pdt-8">x {{item.count}}</text>
						<text class="font-26 c-price pdt-6">￥{{item.line_price}}</text>
					</view>
				</view>

				<view class="w-100 bd-base-bottom mgt-10 mgb-10" style="height: 1px;"></view>
				<view>
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">商品金额</text>
						<text class="font-28">￥{{ goodsPrice.toFixed(2) }}</text>
					</view>
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">会员折扣</text>
						<text class="font-28">{{ userinfo.cut_num }}%</text>
					</view>
					<!-- 余额勾选 -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">可用余额：￥{{ userinfo.money || 0 }}</text>
						<uv-icon
							:name="isMoney ? Pub.getThemeImg('icon/icon_checked.png') : Pub.getThemeImg('icon/icon_check.png')"
							size="36rpx" :class="{'disabled':Number(userinfo.money)<=0}" @tap="useMoney"></uv-icon>
					</view>
					<!-- 积分勾选 -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">可用积分：{{ userinfo.score }}
							可抵扣￥{{ (Math.trunc((userinfo?.score || 0) / 100 * 100) / 100).toFixed(2) }}</text>
						<uv-icon
							:name="isScore ? Pub.getThemeImg('icon/icon_checked.png') : Pub.getThemeImg('icon/icon_check.png')"
							size="36rpx" :class="{'disabled':Number(userinfo.score)<=0}" @tap="useScore"></uv-icon>
					</view>
					<!-- 优惠券 -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18"
						@click="Pub.toPage('/pages-sub/user/coupon', {'isChooseCoupon': 1})">
						<text class="font-26">可用优惠券：￥{{ couponData.amount || 0 }}</text>
						<view class="flex flex-align-center flex-end">
							<text class="c-text-3" :class="{'disabled':!isCoupon}"
								v-if="!couponData.id">{{isCoupon?'请选择':'无可用'}}</text>
							<uv-icon name="arrow-right"></uv-icon>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部支付 -->
		<myfooter>
			<view class="pdl-30 pdr-30 pdt-20 pdb-20 flex flex-between">
				<view class="flex flex-column h-92px flex-justify-center flex-shrink-0">
					<view class="flex flex-align-center">
						<text class="c-text-4">支付金额:</text>
						<text class="font-36 c-primary">￥{{ actualPay }}</text>
					</view>
					<view class="c-text-4">
						<text>(抵扣:</text><text
							class="text-line-through">￥{{ totalDeduct.toFixed(2) }}</text><text>)</text>
					</view>
					<!-- 显示当前支付方式 -->
					<!-- <text class="font-22 c-primary">{{ payTypeText }}</text> -->
				</view>
				<view class="w-320px">
					<view class="btn-primary bgc-com-btn round" @tap="clickSubmit">
						<text>立即购买</text>
					</view>
				</view>
			</view>
		</myfooter>
	</mypage>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		computed
	} from 'vue'
	import {
		onLoad,
		onShow,
		onUnload
	} from '@dcloudio/uni-app'
	import {
		useStore
	} from 'vuex'

	import {
		usePay
	} from './hooks/usePay.js'

	const {
		pay
	} = usePay()

	const store = useStore()
	const userinfo = computed(() => store.state.userinfo)
	const {
		proxy
	} = getCurrentInstance()

	// 接收页面参数
	const props = defineProps(['params'])
	const pageData = JSON.parse(decodeURIComponent(props.params))

	// ============== 核心勾选状态（必须勾选才抵扣） ==============
	const isMoney = ref(false) // 是否使用余额
	const isScore = ref(false) // 是否使用积分
	const couponData = ref({}) // 选中的优惠券

	// 切换余额/积分勾选
	const useMoney = () => isMoney.value = !isMoney.value
	const useScore = () => isScore.value = !isScore.value

	// ============== 金额计算（严格：不勾选=0抵扣） ==============
	// 1. 商品原始总价
	const goodsPrice = computed(() => {
		return pageData.goodsData.reduce((sum, item) => {
			return sum + (parseFloat(item.line_price) * parseInt(item.count))
		}, 0)
	})

	// 2. 优惠券抵扣金额
	const couponAmount = computed(() => Number(couponData.value.amount || 0))

	// 3. 积分抵扣（仅勾选生效，不超过可用积分+不超过应付金额）
	const scoreDeduct = computed(() => {
		if (!isScore.value) return 0
		const availableScore = Math.trunc(Number(userinfo.value.score || 0) / 100 * 100) / 100
		const canDeductMoney = goodsPrice.value - couponAmount.value
		return Math.min(availableScore, Math.max(canDeductMoney, 0))
	})

	// 4. 余额抵扣（仅勾选生效，不超过可用余额+不超过剩余应付金额）
	const moneyDeduct = computed(() => {
		if (!isMoney.value) return 0
		const availableMoney = Number(userinfo.value.money || 0)
		const canDeductMoney = goodsPrice.value - couponAmount.value - scoreDeduct.value
		return Math.min(availableMoney, Math.max(canDeductMoney, 0))
	})

	// 5. 总抵扣金额
	const totalDeduct = computed(() => {
		const total = couponAmount.value + scoreDeduct.value + moneyDeduct.value
		return Math.min(total, goodsPrice.value)
	})

	// 6. 微信实付金额
	const actualPay = computed(() => {
		const pay = goodsPrice.value - totalDeduct.value
		return Math.max(pay, 0).toFixed(2)
	})


	// ============== 自动匹配6种支付方式（核心逻辑） ==============
	const payType = computed(() => {
		const scoreEnough = scoreDeduct.value >= (goodsPrice.value - couponAmount.value)
		const moneyEnough = moneyDeduct.value >= (goodsPrice.value - couponAmount.value - scoreDeduct.value)
		const totalDeductEnough = (scoreDeduct.value + moneyDeduct.value) >= (goodsPrice.value - couponAmount
			.value)

		// 1. 仅积分支付
		if (isScore.value && !isMoney.value && scoreEnough) return 1
		// 2. 仅余额支付
		if (!isScore.value && isMoney.value && moneyEnough) return 2
		// 3. 积分+微信支付
		if (isScore.value && !isMoney.value && !scoreEnough) return 3
		// 4. 余额+微信支付
		if (!isScore.value && isMoney.value && !moneyEnough) return 4
		// 5. 积分+余额支付
		if (isScore.value && isMoney.value && totalDeductEnough) return 5
		// 6. 余额+积分+微信支付
		if (isScore.value && isMoney.value && !totalDeductEnough) return 6
		// 都不勾选：纯微信支付
		return 7
	})

	const payTypeText = computed(() => {
		const scoreEnough = scoreDeduct.value >= (goodsPrice.value - couponAmount.value)
		const moneyEnough = moneyDeduct.value >= (goodsPrice.value - couponAmount.value - scoreDeduct.value)
		const totalDeductEnough = (scoreDeduct.value + moneyDeduct.value) >= (goodsPrice.value - couponAmount
			.value)

		// 1. 仅积分支付
		if (isScore.value && !isMoney.value && scoreEnough) return "支付方式：积分支付"
		// 2. 仅余额支付
		if (!isScore.value && isMoney.value && moneyEnough) return "支付方式：余额支付"
		// 3. 积分+微信支付
		if (isScore.value && !isMoney.value && !scoreEnough) return "支付方式：积分+微信支付"
		// 4. 余额+微信支付
		if (!isScore.value && isMoney.value && !moneyEnough) return "支付方式：余额+微信支付"
		// 5. 积分+余额支付
		if (isScore.value && isMoney.value && totalDeductEnough) return "支付方式：积分+余额支付"
		// 6. 余额+积分+微信支付
		if (isScore.value && isMoney.value && !totalDeductEnough) return "支付方式：余额+积分+微信支付"
		// 都不勾选：纯微信支付
		return "支付方式：微信支付"
	})
	const isCoupon = ref(false);
	// ============== 接口/生命周期 ==============
	// 获取默认最大优惠券
	const getCouponData = async () => {
		const res = await proxy.$api.card({
			page: 1,
			limit: 20,
			status: 0
		})
		if (res.code != 1) {
			return;
		}
		if (res.data.data.length > 0) {
			isCoupon.value = true;
		} else {
			isCoupon.value = false;
		}
		// if (res.code == 1 && res.data.data.length) {
		// 	couponData.value = res.data.data.reduce((max, curr) =>
		// 		Number(curr.amount) > Number(max.amount || 0) ? curr : max
		// 	)
		// }
	}

	// 提交订单
	const clickSubmit = async () => {
		const addressInfo = proxy.Pub.getStore('addressInfo')
		if (!addressInfo?.id) return proxy.Pub.msg('请添加地址')

		// 组装后端需要的所有参数
		const params = {
			...pageData.orderParams,
			address_id: addressInfo.id,
			card_id: couponData.value.id || 0,
		}

		const res = await proxy.$api.creatOrder(params)
		if (res.code == 1) {
			pay(res.data.order_id, payType.value, () => {
				uni.$emit('update_userinfo');
				proxy.Pub.toBack();
			});
		}
	}


	// 监听优惠券选择
	onLoad(() => {
		uni.$emit('update_userinfo')
		uni.$on('choose_coupon', (data) => couponData.value = data)
	})
	onShow(() => {
		getCouponData();
	})

	onUnload(() => uni.$off('choose_coupon'))
</script>

<style lang="scss" scoped>
</style>
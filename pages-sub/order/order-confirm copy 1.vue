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
					<!-- 新增：折扣减免金额 -->
					<!-- <view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">折扣减免</text>
						<text class="font-28 c-price">-￥{{ discountDeduct.toFixed(2) }}</text>
					</view> -->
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

	// ============== 金额计算（新增会员折扣，完整修正） ==============
	// 1. 商品原始总价
	const goodsPrice = computed(() => {
		return pageData.goodsData.reduce((sum, item) => {
			return sum + (parseFloat(item.line_price) * parseInt(item.count))
		}, 0)
	})

	// 2. 会员折扣率 (cut_num=100 → 1.0，cut_num=90 → 0.9)
	const discountRate = computed(() => {
		const cutNum = Number(userinfo.value.cut_num || 100)
		return cutNum / 100
	})

	// 3. 会员折扣后 应付基准金额
	const discountedPrice = computed(() => {
		return goodsPrice.value * discountRate.value
	})

	// 4. 会员折扣抵扣金额（新增：计入总抵扣）
	const discountDeduct = computed(() => {
		return goodsPrice.value - discountedPrice.value
	})

	// 5. 优惠券抵扣金额
	const couponAmount = computed(() => Number(couponData.value.amount || 0))

	// 6. 积分抵扣金额（基于折扣后金额计算）
	const scoreDeductMoney = computed(() => {
		if (!isScore.value) return 0
		const availableScore = Math.trunc(Number(userinfo.value.score || 0) / 100 * 100) / 100
		// 计算基数：折扣后金额 - 优惠券
		const canDeductMoney = discountedPrice.value - couponAmount.value
		return Math.min(availableScore, Math.max(canDeductMoney, 0))
	})

	// 【后端要求：integral_cost传积分数量，不是金额！】
	const scoreDeductNum = computed(() => {
		return Math.round(scoreDeductMoney.value * 100)
	})

	// 7. 余额抵扣金额（基于折扣后金额计算）
	const moneyDeduct = computed(() => {
		if (!isMoney.value) return 0
		const availableMoney = Number(userinfo.value.money || 0)
		// 计算基数：折扣后金额 - 优惠券 - 积分
		const canDeductMoney = discountedPrice.value - couponAmount.value - scoreDeductMoney.value
		return Math.min(availableMoney, Math.max(canDeductMoney, 0))
	})

	// 8. 总抵扣金额（包含：会员折扣+优惠券+积分+余额）
	const totalDeduct = computed(() => {
		const total = discountDeduct.value + couponAmount.value + scoreDeductMoney.value + moneyDeduct.value
		return Math.min(total, goodsPrice.value)
	})

	// 9. 最终实付金额（折扣后金额 - 所有抵扣）
	const actualPay = computed(() => {
		const pay = discountedPrice.value - couponAmount.value - scoreDeductMoney.value - moneyDeduct.value
		return Math.max(pay, 0).toFixed(2)
	})

	// ============== 支付方式逻辑（基于折扣后金额修正） ==============
	const payType = computed(() => {
		const basePrice = discountedPrice.value - couponAmount.value
		const scoreEnough = scoreDeductMoney.value >= basePrice
		const moneyEnough = moneyDeduct.value >= (basePrice - scoreDeductMoney.value)
		const totalDeductEnough = (scoreDeductMoney.value + moneyDeduct.value) >= basePrice

		if (isScore.value && !isMoney.value && scoreEnough) return 1
		if (!isScore.value && isMoney.value && moneyEnough) return 2
		if (isScore.value && !isMoney.value && !scoreEnough) return 3
		if (!isScore.value && isMoney.value && !moneyEnough) return 4
		if (isScore.value && isMoney.value && totalDeductEnough) return 5
		if (isScore.value && isMoney.value && !totalDeductEnough) return 6
		return 7
	})

	const payTypeText = computed(() => {
		const basePrice = discountedPrice.value - couponAmount.value
		const scoreEnough = scoreDeductMoney.value >= basePrice
		const moneyEnough = moneyDeduct.value >= (basePrice - scoreDeductMoney.value)
		const totalDeductEnough = (scoreDeductMoney.value + moneyDeduct.value) >= basePrice

		if (isScore.value && !isMoney.value && scoreEnough) return "支付方式：积分支付"
		if (!isScore.value && isMoney.value && moneyEnough) return "支付方式：余额支付"
		if (isScore.value && !isMoney.value && !scoreEnough) return "支付方式：积分+微信支付"
		if (!isScore.value && isMoney.value && !moneyEnough) return "支付方式：余额+微信支付"
		if (isScore.value && isMoney.value && totalDeductEnough) return "支付方式：积分+余额支付"
		if (isScore.value && isMoney.value && !totalDeductEnough) return "支付方式：余额+积分+微信支付"
		return "支付方式：微信支付"
	})

	const isCoupon = ref(false);

	// ============== 接口/生命周期 ==============
	const getCouponData = async () => {
		const res = await proxy.$api.card({
			page: 1,
			limit: 20,
			status: 0
		})
		if (res.code != 1) return;
		isCoupon.value = res.data.data.length > 0;
	}

	// 确认订单接口（参数自动适配新计算逻辑）
	const confirmOrderApi = async (orderId) => {
		const params = {
			token: uni.getStorageSync('token'),
			order_id: String(orderId),
			// money_cost: String(isMoney.value ? moneyDeduct.value.toFixed(2) : '0'),
			// integral_cost: String(isScore.value ? scoreDeductNum.value : '0'),
			money_cost: userinfo.value.money,
			integral_cost: userinfo.value.score,
			card_id: String(couponData.value.id || '0')
		}
		const res = await proxy.$api.confirmTheOrder(params)
		return res
	}

	// 提交订单逻辑
	const clickSubmit = async () => {
		const addressInfo = proxy.Pub.getStore('addressInfo')
		if (!addressInfo?.id) return proxy.Pub.msg('请添加地址')

		const params = {
			...pageData.orderParams,
			address_id: addressInfo.id,
			card_id: couponData.value.id || 0,
		}

		// 1. 创建订单
		const res = await proxy.$api.creatOrder(params)
		if (res.code != 1) return

		const orderId = res.data.order_id
		const orderSn = res.data.order_sn

		// 2. 支付前确认订单
		const confirmData = await confirmOrderApi(orderId)
		if (confirmData.code != 1) {
			return proxy.Pub.msg('订单确认失败，请重试')
		}

		// 3. 发起支付
		pay(orderId, orderSn, confirmData.data.order_type, () => {
			uni.$emit('update_userinfo');
			proxy.Pub.toBack();
		});
	}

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
	:deep(.disabled) {
		opacity: 0.4 !important;
		pointer-events: none !important;
		cursor: not-allowed !important;
	}
</style>
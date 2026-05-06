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

					<!-- ====================== 最终版 优惠券区域 ====================== -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<!-- 左侧：选择优惠券（点击跳转） -->
						<view class="flex flex-align-center" :class="{'disabled': !isCoupon}"
							@click="isCoupon && Pub.toPage('/pages-sub/user/coupon', {'isChooseCoupon': 1})">
							<text class="font-26">
								<template v-if="!isCoupon">可用优惠券：无可用</template>
								<template v-else-if="!couponData.id">可用优惠券：请选择</template>
								<template v-else>可用优惠券：￥{{ couponData.amount }}</template>
							</text>
							<uv-icon v-if="isCoupon" name="arrow-right" size="26rpx" class="mgl-12"></uv-icon>
						</view>

						<!-- 右侧：勾选是否使用（和余额/积分完全一致） -->
						<view :class="{'disabled': !isCoupon || !couponData.id}" @tap="toggleCouponUse">
							<uv-icon v-if="isCoupon"
								:name="useCoupon ? Pub.getThemeImg('icon/icon_checked.png') : Pub.getThemeImg('icon/icon_check.png')"
								size="36rpx"></uv-icon>
						</view>
					</view>

					<!-- 余额勾选 -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">可用余额：￥{{ userinfo.money || 0 }}</text>
						<view :class="{'disabled':Number(userinfo.money)<=0}" @tap="useMoney">
							<uv-icon
								:name="isMoney ? Pub.getThemeImg('icon/icon_checked.png') : Pub.getThemeImg('icon/icon_check.png')"
								size="36rpx"></uv-icon>
						</view>
					</view>

					<!-- 积分勾选 -->
					<view class="flex flex-between flex-align-center pdt-18 pdb-18">
						<text class="font-26">可用积分：{{ userinfo.score }}
							可抵扣￥{{ (Math.trunc((userinfo?.score || 0) / 100 * 100) / 100).toFixed(2) }}</text>
						<view :class="{'disabled': scoreDisabled}" @tap="scoreCanUse && useScore()">
							<uv-icon
								:name="isScore ? Pub.getThemeImg('icon/icon_checked.png') : Pub.getThemeImg('icon/icon_check.png')"
								size="36rpx"></uv-icon>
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
		computed,
		watch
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

	// 核心勾选状态
	const isMoney = ref(false)
	const isScore = ref(false)
	const couponData = ref({})
	const useCoupon = ref(false) // 优惠券是否使用

	// ============== 金额计算 ==============
	const goodsPrice = computed(() => {
		return pageData.goodsData.reduce((sum, item) => {
			return sum + (parseFloat(item.line_price) * parseInt(item.count))
		}, 0)
	})

	const discountRate = computed(() => {
		const cutNum = Number(userinfo.value.cut_num || 100)
		return cutNum / 100
	})

	const discountedPrice = computed(() => {
		return goodsPrice.value * discountRate.value
	})

	// 优惠券抵扣（仅勾选+选中才生效）
	const couponAmount = computed(() => {
		if (!useCoupon.value || !couponData.value.id) return 0
		return Number(couponData.value.amount || 0)
	})

	const needPayPrice = computed(() => {
		return discountedPrice.value - couponAmount.value
	})

	// 积分禁用逻辑
	const balanceEnough = computed(() => {
		const userMoney = Number(userinfo.value.money || 0)
		return userMoney >= needPayPrice.value
	})

	const scoreDisabled = computed(() => {
		return Number(userinfo.value.score) <= 0 || balanceEnough.value
	})

	const scoreCanUse = computed(() => {
		return !scoreDisabled.value
	})

	// 监听：余额足够自动取消积分
	watch(balanceEnough, (val) => {
		if (val) isScore.value = false
	})

	// 监听：选中优惠券自动勾选使用
	watch(couponData, (val) => {
		useCoupon.value = !!val.id
	})

	// ============== 切换方法 ==============
	const useMoney = () => {
		isMoney.value = !isMoney.value
	}

	const useScore = () => {
		if (scoreCanUse.value) isScore.value = !isScore.value
	}

	// 优惠券勾选切换（仅已选券可切换）
	const toggleCouponUse = () => {
		if (couponData.value.id) {
			useCoupon.value = !useCoupon.value
		}
	}

	// ============== 抵扣计算 ==============
	const discountDeduct = computed(() => goodsPrice.value - discountedPrice.value)

	const scoreDeductMoney = computed(() => {
		if (!isScore.value) return 0
		const available = Math.trunc(Number(userinfo.value.score || 0) / 100 * 100) / 100
		return Math.min(available, needPayPrice.value)
	})

	const scoreDeductNum = computed(() => Math.round(scoreDeductMoney.value * 100))

	const moneyDeduct = computed(() => {
		if (!isMoney.value) return 0
		const available = Number(userinfo.value.money || 0)
		const canDeduct = needPayPrice.value - scoreDeductMoney.value
		return Math.min(available, canDeduct)
	})

	const totalDeduct = computed(() => {
		const total = discountDeduct.value + couponAmount.value + scoreDeductMoney.value + moneyDeduct.value
		return Math.min(total, goodsPrice.value)
	})

	const actualPay = computed(() => {
		const pay = needPayPrice.value - scoreDeductMoney.value - moneyDeduct.value
		return Math.max(pay, 0).toFixed(2)
	})

	// ============== 支付类型 ==============
	const payType = computed(() => {
		const base = needPayPrice.value
		const scoreEnough = scoreDeductMoney.value >= base
		const moneyEnough = moneyDeduct.value >= (base - scoreDeductMoney.value)
		const totalEnough = scoreDeductMoney.value + moneyDeduct.value >= base

		if (isScore.value && !isMoney.value && scoreEnough) return 1
		if (!isScore.value && isMoney.value && moneyEnough) return 2
		if (isScore.value && !isMoney.value && !scoreEnough) return 3
		if (!isScore.value && isMoney.value && !moneyEnough) return 4
		if (isScore.value && isMoney.value && totalEnough) return 5
		if (isScore.value && isMoney.value && !totalEnough) return 6
		return 7
	})

	// ============== 优惠券获取 ==============
	const isCoupon = ref(false)
	const getCouponData = async () => {
		const res = await proxy.$api.card({
			page: 1,
			limit: 20,
			status: 0
		})
		if (res.code !== 1) return
		isCoupon.value = res.data.data.length > 0
	}

	// ============== 订单提交 ==============
	const confirmOrderApi = async (orderId) => {
		const params = {
			token: uni.getStorageSync('token'),
			order_id: String(orderId),
			money_cost: String(isMoney.value ? userinfo.value.money : '0'),
			integral_cost: String(isScore.value ? userinfo.value.score : '0'),
			card_id: useCoupon.value ? String(couponData.value.id || '0') : '0'
		}
		return await proxy.$api.confirmTheOrder(params)
	}

	const clickSubmit = async () => {
		const addressInfo = proxy.Pub.getStore('addressInfo')
		if (!addressInfo?.id) return proxy.Pub.msg('请添加地址')

		const params = {
			...pageData.orderParams,
			address_id: addressInfo.id,
			card_id: useCoupon.value ? couponData.value.id || 0 : 0
		}

		const res = await proxy.$api.creatOrder(params)
		if (res.code !== 1) return

		const confirmData = await confirmOrderApi(res.data.order_id)
		if (confirmData.code !== 1) return proxy.Pub.msg('订单确认失败')

		pay(res.data.order_id, res.data.order_sn, confirmData.data.order_type, () => {
			uni.$emit('update_userinfo')
			uni.$emit('update_cartNum')
			proxy.Pub.toBack()
		})
	}

	// 生命周期
	onLoad(() => uni.$on('choose_coupon', (data) => couponData.value = data))
	onShow(() => {
		uni.$emit('update_userinfo');
		getCouponData()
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
import {
	getCurrentInstance
} from 'vue'

/**
 * 统一支付 Hooks (Vue3 + UniApp 微信小程序)
 * 仅暴露 pay 支付方法
 * @returns { pay } 支付方法
 */
export function usePay() {
	const {
		proxy
	} = getCurrentInstance()

	/**
	 * 统一支付入口方法
	 * @param {string|number} order_id - 订单ID（必传）
	 * @param {number} pay_type - 支付类型（必传）
	 * @param {Function} successCallback - 支付成功自定义回调（可选）
	 */
	const pay = async (order_id, order_sn, pay_type, successCallback) => {
		// 1. 参数校验
		if (!order_id) {
			proxy.Pub.msg('订单ID不能为空')
			return
		}
		if (pay_type === undefined) {
			proxy.Pub.msg('支付类型不能为空')
			return
		}
		try {
			// 2. 判断是否需要微信支付：3、4、6、7 才调微信
			const wechatPayTypes = [3, 4, 6, 7]
			const needWechatPay = wechatPayTypes.includes(Number(pay_type))

			if (needWechatPay) {
				// ============== 情况1：需要微信支付 ==============
				uni.showLoading({
					title: '正在微信支付...',
					mask: true
				});

				// ① 调用接口：获取微信支付签名参数（你的要求）
				const signRes = await proxy.$api.testWeiPay({
					order_id: order_sn
				})
				uni.hideLoading()

				if (signRes.code !== 1) {
					proxy.Pub.msg(signRes.msg || '获取支付参数失败')
					return
				}
				const payParams = signRes.data

				// ② 调起微信支付
				uni.requestPayment({
					timeStamp: String(payParams.timeStamp),
					nonceStr: payParams.nonceStr,
					package: payParams.package,
					signType: payParams.signType,
					paySign: payParams.paySign,

					// 支付成功
					success: async () => {
						proxy.Pub.msg('支付成功', 'success').then(() => {
							successCallback && typeof successCallback === 'function' &&
								successCallback()
						})
						// const res = await proxy.$api.payOrder({
						// 	order_id,
						// 	pay_type
						// })
						// 执行自定义回调

					},

					// 支付失败/取消
					fail: (err) => {
						console.error('微信支付失败：', err)
						proxy.Pub.msg(err.errMsg.includes('cancel') ? '已取消支付' : '支付失败，请重试')
					}
				})

			} else {
				// ============== 情况2：直接支付（无需微信） ==============
				uni.showLoading({
					title: '支付处理中...',
					mask: true
				});
				// 调用后端【直接支付接口】（自行修改接口名）
				let params = {
					order_id,
					pay_type
				}
				const res = await proxy.$api.payOrder(params)
				uni.hideLoading()

				if (res.code === 1) {
					proxy.Pub.msg('支付成功', 'success').then(() => {
						successCallback && typeof successCallback === 'function' && successCallback()
					})
					// 执行自定义回调
				} else {
					proxy.Pub.msg(res.msg || '支付失败')
				}
			}
		} catch (error) {
			uni.hideLoading()
			proxy.Pub.msg('支付异常，请重试')
			console.error('支付报错：', error)
		}
	}

	// 仅暴露支付方法
	return {
		pay
	}
}
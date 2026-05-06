<template>
	<uv-popup ref="addCartRef" mode="bottom" round="30rpx" :closeable="true" :customStyle="{'overflow':'visible'}"
		@change="changeStatus">
		<view class="pd-32 bd-base-bottom pdt-0 flex flex-align-center">
			<view class="w-190px" style="margin-top: -30rpx;">
				<uv-image :src="Pub.getImgUrl(data.main_pic)" width="190rpx" height="190rpx"></uv-image>
			</view>
			<view class="flex flex-column pdl-20 mgt-40">
				<text class="font-32 font-middle">{{data.name}}</text>
				<text class="font-48 c-price font-middle mgt-30">￥{{data.line_price}}</text>
			</view>
		</view>
		<view class="mgt-24 pdl-32 pdr-32 flex flex-between">
			<text class="font-28">购买数量</text>
			<quantity-selector :initialQuantity="params.goods_num" @update="updateNum"></quantity-selector>
		</view>
		<view class="pd-32">
			<view class="btn-primary com-btn-bgc round" @tap="Pub.throttle(()=>clickNext(),500)">
				<text>下一步</text>
			</view>
		</view>
	</uv-popup>

</template>

<script setup>
	import {
		reactive,
		ref,
		watch,
		getCurrentInstance
	} from 'vue'
	import quantitySelector from './quantity-selector.vue';

	const {
		proxy
	} = getCurrentInstance();


	const props = defineProps(['status', 'data', 'isBuy']);
	const emit = defineEmits(['close'])
	const addCartRef = ref(null);

	console.log(props.status);
	const params = reactive({
		goods_id: props.data?.id,
		goods_num: 1
	})
	if (props.status == 'show') {
		addCartRef.value?.open();
	} else {
		addCartRef.value?.close();
	}
	watch([() => props.status, () => props.data], ([newStatus, newData]) => {
		if (newStatus === 'show') {
			addCartRef.value?.open();
			// 直接使用 newData，不要尝试修改 props
			params.goods_id = newData.id;
			params.goods_num = 1; // 重置数量
		} else {
			addCartRef.value?.close();
		}
	}, {
		immediate: true
	}) // 添加 immediate 处理初始状态
	const changeStatus = (e) => {
		if (!e.show) {
			emit('close');
		}
	}
	const close = () => {
		addCartRef.value?.close();
		emit('close');
	}
	const updateNum = (val) => {
		params.goods_num = val;
	}
	const clickNext = () => {
		console.log(params);
		if (props.isBuy) {
			onBuy();
		} else {
			onAddCart();
		}
	}
	const onAddCart = async () => {
		const res = await proxy.$api.addShopCarGoods(params);
		if (res.code == 1) {
			proxy.Pub.msg('添加成功', 'success');
			uni.$emit('update_cartNum')
			emit('close');
		}
	}
	const onBuy = async () => {
		const {
			id,
			name,
			main_pic,
			line_price,
			stock_price
		} = props.data
		const goodsItem = {
			id,
			name,
			main_pic,
			line_price,
			stock_price,
			count: params.goods_num
		}
		let paramsBuy = {
			orderParams: {
				order_way: 0,
				...params
			},
			goodsData: [goodsItem]
		}
		console.log(paramsBuy)
		emit('close');
		proxy.Pub.toPage('/pages-sub/order/order-confirm', {
			params: encodeURIComponent(JSON.stringify(paramsBuy))
		});
	}
</script>

<style lang="scss" scoped>

</style>
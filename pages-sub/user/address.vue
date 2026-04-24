<template>
	<mypage>
		<mynavbar title="地址管理"></mynavbar>
		<view class="pd-24">
			<view class="bgc-primary border-radius-16 pd-24 mgb-20" v-for="item in list" :key="item.id">
				<view class="pdt-12 pdb-18 bd-base-bottom" @tap="chooseAddress(item)">
					<view class="flex flex-align-center">
						<text class="font-32 font-middle">{{item.consignee_name}}</text>
						<text class="font-28 pdl-10 c-text-3">{{Pub.formatPhone(item.consignee_mobile)}}</text>
					</view>
					<view class="mgt-18">
						<text
							class="font-26">{{item.province_name}}{{item.city_name}}{{item.area_name}}{{item.detail}}</text>
					</view>
				</view>
				<view class="flex flex-between mgt-20">
					<view class="flex flex-align-center" @tap="setDefault(item)">
						<uv-icon
							:name="item.status ==1?Pub.getThemeImg('icon/icon_checked.png'):Pub.getThemeImg('icon/icon_check.png')"
							size="30rpx"></uv-icon>
						<text class="font-26 c-text-3 pdl-12">默认寄件地址</text>
					</view>
					<view class="flex-1 flex flex-align-center flex-end">
						<!-- <uv-icon :name="Pub.getThemeImg('icon/edit.png')" size="24rpx" label="编辑" label-color="#655D57"
							label-size="26rpx"></uv-icon>
						<view class="w-32px"></view> -->
						<uv-icon :name="Pub.getThemeImg('icon/delete.png')" size="24rpx" label="删除"
							label-color="#655D57" label-size="26rpx" @tap="delAddress(item)"></uv-icon>

					</view>
				</view>
			</view>
			<nodata v-if="loaded && list.length == 0"></nodata>
		</view>
		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button class="btn-primary bgc-com-btn round" @tap="handleChooseAddress">
					<uv-icon :name="Pub.getThemeImg('icon/wechat_white.png')" size="36rpx"></uv-icon>
					<text class="font-34 pdl-10">导入微信地址</text>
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
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const props = defineProps(['isChooseAddress']);

	const loaded = ref(false);
	const list = ref([]);
	const getAddressList = async () => {
		const res = await proxy.$api.addressList();
		if (res.code == 1) {
			list.value = res.data;
			if (list.value.length > 0) {
				let addressDefault = list.value.filter(item => item.status == 1);
				if (addressDefault.length > 0) {
					proxy.Pub.setStore('setAddressInfo', addressDefault[0]);
				}
			}
		}
		loaded.value = true;
	}
	const handleChooseAddress = async () => {
		try {
			// 1. 调用 API，调起微信地址选择页
			const res = await uni.chooseAddress();

			// 2. 判断是否成功
			if (res.errMsg === 'chooseAddress:ok') {
				// 3. 将选中的地址保存到 data 中
				console.log('选中的地址：', res);
				addAddress(res);
			} else {
				uni.showToast({
					title: '导入失败',
					icon: 'none'
				});
			}
		} catch (err) {
			// 用户取消或接口调用失败
			console.log('获取地址失败', err);
			uni.showToast({
				title: '已取消或操作失败',
				icon: 'none'
			});
		}
	}
	const addAddress = async (data) => {
		const params = {
			consignee_name: data.userName,
			consignee_mobile: data.telNumber,
			province: data.provinceName,
			city: data.cityName,
			area: data.countyName,
			detail: data.detailInfo,
			status: 0,
		}
		const res = await proxy.$api.addAddress(params);
		if (res.code == 1) {
			proxy.Pub.msg('导入成功', 'success');
			getAddressList();
		}
	}
	const setDefault = async (data) => {
		let params = {
			address_id: data.id,
			consignee_name: data.consignee_name,
			consignee_mobile: data.consignee_mobile,
			province: data.province_name,
			city: data.city_name,
			area: data.area_name,
			detail: data.detail,
			status: data.status == 1 ? 0 : 1
		}
		const res = await proxy.$api.editAddress(params);
		if (res.code == 1) {
			getAddressList();
		}
	}
	const delAddress = async (data) => {
		await proxy.Pub.confirm('您确定要删除该地址吗？');
		let params = {
			address_id: data.id
		}
		const res = await proxy.$api.delAddress(params);
		if (res.code == 1) {
			proxy.Pub.msg('删除成功', 'success');
			getAddressList();
		}
	}
	const chooseAddress = (data) => {
		console.log(data);
		console.log(props.isChooseAddress);
		if (props.isChooseAddress == 1) {
			proxy.Pub.setStore('setAddressInfo', data);
			proxy.Pub.toBack();
		}
	}

	onLoad(() => {

	})
	onShow(() => {
		getAddressList();
	})
</script>

<style lang="scss" scoped>

</style>
<template>
	<view class="inline-block">
		<view class="inline-flex flex-align-center bd-second border-radius-10 overflow-hidden">
			<!-- 减少按钮 -->
			<view class="w-50px h-50px flex flex-align-center flex-justify-center"
				:class="{ disabled: loading || currentQuantity <= 1 }" @tap="handleDecrease">
				<text class="font-50 c-black mgb-6">-</text>
			</view>

			<!-- 数量输入框 -->
			<input class="w-64px h-50px pdl-2 pdr-2 bd-second-left bd-second-right align-center font-26"
				style="line-height: 50rpx;" type="number" v-model="inputValue" :disabled="true"
				@input="handleIntegerInput" @blur="handleInputBlur" />

			<!-- 增加按钮 -->
			<view class="w-50px h-50px flex flex-align-center flex-justify-center"
				:class="{ disabled: loading || currentQuantity >= maxStock }" @tap="handleIncrease">
				<text class="font-40 c-black mgb-6">+</text>
			</view>
		</view>

	</view>
</template>

<script>
	export default {
		name: "QuantitySelector",
		props: {
			// 初始数量
			initialQuantity: {
				type: Number,
				default: 1
			},
			minNum: {
				type: Number,
				default: 1,
			},
			// 最大库存量
			maxStock: {
				type: Number,
				default: 999
			},
			// 是否启用删除功能（数量为0时是否提示删除）
			enableDelete: {
				type: Boolean,
				default: true
			},
			// 是否显示删除确认弹窗
			confirmBeforeDelete: {
				type: Boolean,
				default: true
			},
			// 是否显示提示（使用 uni.showToast）
			showToast: {
				type: Boolean,
				default: true
			}
		},
		data() {
			return {
				currentQuantity: this.initialQuantity,
				inputValue: this.initialQuantity,
				loading: false,
				toastMessage: ''
			};
		},
		watch: {
			initialQuantity(newVal) {
				this.currentQuantity = newVal;
				this.inputValue = newVal;
			}
		},
		methods: {
			// 减少数量
			handleDecrease() {
				if (this.loading) return;

				const newQuantity = this.currentQuantity - 1;

				// 如果当前数量已经是 1，再减少就变成 0
				if (this.currentQuantity <= 1) {
					if (this.enableDelete) {
						// 触发删除逻辑
						this.handleDelete();
					} else {
						// 仅提示不能小于1
						this.showErrorMessage("数量不能小于1");
					}
					return;
				}

				// 正常减少
				this.updateQuantity(newQuantity);
			},

			// 增加数量
			handleIncrease() {
				if (this.loading) return;

				const newQuantity = this.currentQuantity + 1;

				if (newQuantity > this.maxStock) {
					// this.showErrorMessage(`不能超过库存量 ${this.maxStock}`);
					return;
				}

				this.updateQuantity(newQuantity);
			},
			handleIntegerInput(event) {
				let value = event.detail.value;

				// 1. 只保留数字（去除负号、小数点等）
				value = value.replace(/[^\d]/g, '');

				// 2. 去除前导0
				if (value.length > 1 && value.startsWith('0')) {
					value = value.replace(/^0+/, '');
				}

				// 3. 如果为空，设为最小值
				if (value === '') {
					value = '1';
				}

				// 4. 转换为整数并检查范围
				let intValue = parseInt(value);

				if (intValue < this.minValue) {
					intValue = this.minValue;
				} else if (intValue > this.maxValue) {
					intValue = this.maxValue;
				}

				this.inputValue = intValue;

				this.$emit("update", Math.floor(intValue));
				this.$emit("change", Math.floor(intValue));
			},
			// 输入框失焦处理
			handleInputBlur() {
				let newQuantity = parseInt(this.inputValue);

				// 处理无效输入
				if (isNaN(newQuantity) || newQuantity === null || newQuantity === "" || newQuantity == "0") {
					newQuantity = 1;
				}

				// 限制范围
				if (newQuantity < 1) {
					if (this.enableDelete && newQuantity === 0) {
						this.handleDelete();
						return;
					}
					newQuantity = 1;
					this.showErrorMessage("数量不能小于1");
				} else if (newQuantity > this.maxStock) {
					newQuantity = this.maxStock;
					this.showErrorMessage(`不能超过库存量 ${this.maxStock}`);
				}

				// 更新数量
				this.updateQuantity(Math.floor(newQuantity));
			},

			// 统一更新数量方法
			updateQuantity(newQuantity) {
				if (this.loading) return;

				this.loading = true;
				this.currentQuantity = newQuantity;
				this.inputValue = newQuantity;

				// 传递给父组件
				this.$emit("update", newQuantity);
				this.$emit("change", newQuantity);

				setTimeout(() => {
					this.loading = false;
				}, 100);
			},

			// 处理删除逻辑
			handleDelete() {
				this.$emit("delete");
			},

			// 确认删除
			confirmDelete() {
				this.$refs.deletePopup.close();
				this.$emit("delete");
				this.$emit("update", 0);
			},

			// 取消删除
			cancelDelete() {
				this.$refs.deletePopup.close();
				// 数量恢复为 1
				this.updateQuantity(1);
			},

			// 显示错误提示
			showErrorMessage(message) {
				if (this.showToast) {
					uni.showToast({
						title: message,
						icon: "none",
						duration: 2000
					});
				}
				this.$emit("error", message);
			}
		}
	};
</script>

<style scoped>

</style>
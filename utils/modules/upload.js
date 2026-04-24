/**
 * 仅封装：选择图片 + 自动压缩
 * 返回：压缩后的本地临时路径 tempFilePath
 * 上传逻辑由页面自行实现
 */
export const chooseAndCompressImage = async () => {
	return new Promise((resolve, reject) => {
		uni.chooseImage({
			count: 1,
			// 核心压缩配置（强制压缩，缩小体积）
			sizeType: ['compressed'],
			sourceType: ['album', 'camera'],
			maxWidth: 1080, // 限制最大宽度
			maxHeight: 1080, // 限制最大高度
			quality: 0.7, // 压缩质量
			success: (res) => {
				// 返回 压缩后的本地临时图片路径
				resolve(res.tempFilePaths[0])
			},
			fail: () => {
				reject('取消选择图片')
			}
		})
	})
}
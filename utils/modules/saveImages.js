/**
 * 批量保存图片到手机相册（UniApp小程序专用修复版）
 * 优化：单图/多图区分提示，单张仅提示成功/失败，多张显示数量
 * 修复：await downloadFile数组下标错误、权限前置、错误日志、顺序执行
 * @param {Array} imageList 图片https地址数组
 * @returns {Promise} 结果对象
 */
export const saveMultipleImages = async (imageList) => {
	// 校验参数
	if (!imageList || !Array.isArray(imageList) || imageList.length === 0) {
		uni.showToast({
			title: '暂无图片可保存',
			icon: 'none'
		});
		return Promise.reject('图片数组为空');
	}

	// #ifdef MP-WEIXIN
	// 小程序：先申请相册写入权限（必须前置！）
	try {
		const setting = await uni.getSetting();
		// 未授权则申请
		if (!setting.authSetting['scope.writePhotosAlbum']) {
			await uni.authorize({
				scope: 'scope.writePhotosAlbum'
			});
		}
	} catch (err) {
		console.error('相册权限失败', err);
		uni.showModal({
			title: '权限提示',
			content: '请开启相册存储权限，否则无法保存图片',
			confirmText: '去开启',
			success: (modalRes) => {
				if (modalRes.confirm) uni.openSetting();
			}
		});
		return Promise.reject('权限获取失败');
	}
	// #endif

	uni.showLoading({
		title: '保存中...'
	});
	let successCount = 0;
	const failList = [];
	const total = imageList.length;

	// 顺序循环保存（小程序禁止并发Promise.all，会被微信拦截）
	for (let i = 0; i < total; i++) {
		const imgUrl = imageList[i];
		try {
			let filePath = imgUrl;

			// 网络图片：正确await下载写法（修复数组下标BUG！！！）
			if (imgUrl.startsWith('http')) {
				console.log('正在下载第' + (i + 1) + '张:', imgUrl);
				const downloadRes = await uni.downloadFile({
					url: imgUrl
				});

				// 正确判断状态码（不再用[0][1]数组下标！）
				if (downloadRes.statusCode !== 200) {
					throw new Error('下载HTTP状态错误:' + downloadRes.statusCode);
				}
				filePath = downloadRes.tempFilePath; // 正确取值！不是[1]！
				console.log('下载成功本地路径:', filePath);
			}

			// 保存到相册
			await uni.saveImageToPhotosAlbum({
				filePath
			});
			successCount++;
			console.log('第' + (i + 1) + '张保存成功');

		} catch (err) {
			console.error('第' + i + '张保存失败:', imgUrl, err);
			failList.push({
				index: i,
				url: imgUrl,
				error: err.errMsg || err.message
			});
		}
	}

	uni.hideLoading();

	// ===================== 优化：区分单图/多图提示 =====================
	if (total === 1) {
		// 单张图片：仅提示成功/失败
		if (successCount === 1) {
			uni.showToast({
				title: '保存成功',
				icon: 'success'
			});
			return Promise.resolve({
				successCount,
				total,
				failList
			});
		} else {
			uni.showToast({
				title: '保存失败',
				icon: 'none'
			});
			return Promise.reject({
				successCount,
				total,
				failList
			});
		}
	} else {
		// 多张图片：显示数量统计
		if (successCount === total) {
			uni.showToast({
				title: `保存成功(${successCount}/${total})`,
				icon: 'success'
			});
			return Promise.resolve({
				successCount,
				total,
				failList
			});
		} else {
			uni.showToast({
				title: `成功${successCount}张，失败${failList.length}张`,
				icon: 'none',
				duration: 3000
			});
			return Promise.reject({
				successCount,
				total,
				failList
			});
		}
	}
	// ==============================================================
};
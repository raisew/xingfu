const compressImgH5 = (file) => {
	var fileSize = parseFloat(parseInt(file['size']) / 1024 / 1024).toFixed(2)
	var read = new FileReader()
	read.readAsDataURL(file)
	return new Promise(function(resolve, reject) {
		read.onload = function(e) {
			var img = new Image()
			img.src = e.target.result
			img.onload = function() {
				// 默认按比例压缩
				var w = this.width
				var h = this.height
				// 生成canvas
				var canvas = document.createElement('canvas')
				var ctx = canvas.getContext('2d')
				var base64
				// 创建属性节点
				canvas.setAttribute('width', w)
				canvas.setAttribute('height', h)
				ctx.drawImage(this, 0, 0, w, h)
				if (fileSize < 1) {
					// 如果图片小于一兆 那么压缩0.5
					base64 = canvas.toDataURL('image/jpeg', 0.6)
				} else if (fileSize > 1 && fileSize < 2) {
					// 如果图片大于1M并且小于2M 那么压缩0.5
					base64 = canvas.toDataURL('image/jpeg', 0.4)
				} else {
					// 如果图片超过2m 那么压缩0.2
					base64 = canvas.toDataURL('image/jpeg', 0.2)
				}
				// 回调函数返回file的值（将base64编码转成file）
				var files = dataURLtoFile(base64, file.name) // 如果后台接收类型为base64的话这一步可以省略
				resolve(files)
			}
		}
	})
}
const comporessImgApp = (file) => {
	return new Promise(resolve => {
		uni.compressImage({
			src: file.path,
			quality: 20,
			width: "80%",
			format: "png",
			success: res => {
				resolve(res.tempFilePath)
			}
		})
	})
}

const compressImg = (file) => {
	// #ifdef H5
	return compressImgH5(file);
	// #endif
	// #ifndef H5
	return comporessImgApp(file);
	// #endif
}

// base64转码（压缩完成后的图片为base64编码，这个方法可以将base64编码转回file文件）
const dataURLtoFile = (dataurl, filename) => {
	var arr = dataurl.split(',')
	var mime = arr[0].match(/:(.*?);/)[1]
	var bstr = atob(arr[1])
	var n = bstr.length
	var u8arr = new Uint8Array(n)
	while (n--) {
		u8arr[n] = bstr.charCodeAt(n)
	}
	return new File([u8arr], filename, {
		type: mime
	})
}
const compressBase64 = async (base64String, maxWidth, quality) => {
	const mimeType = base64String.match(/:(.*?);/)[1];
	const image = new Image();

	const promise = new Promise(resolve => {
		image.onload = resolve;
		image.src = base64String;
	});

	await promise;

	let width = image.width;
	let height = image.height;

	if (Math.max(width, height) > maxWidth) {
		if (width > height) {
			height *= maxWidth / width;
			width = maxWidth;
		} else {
			width *= maxWidth / height;
			height = maxWidth;
		}
	}

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;

	const context = canvas.getContext('2d');
	context.clearRect(0, 0, width, height);
	context.drawImage(image, 0, 0, width, height);

	return canvas.toDataURL(mimeType, quality);
}

export {
	compressBase64,
	compressImg,
	dataURLtoFile
}
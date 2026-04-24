<template>
	<uv-icon :name="checked?Pub.getThemeImg('icon/icon_checked.png'):Pub.getThemeImg('icon/icon_check.png')"
		size="32rpx"></uv-icon>
</template>

<script setup>
	const props = defineProps(['checked']);
</script>

<style>

</style>